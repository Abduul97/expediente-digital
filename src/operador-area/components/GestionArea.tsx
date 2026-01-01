import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { useExpediente, expedientesService, EstadoBadge, TIPO_TRAMITE_CONFIG } from '../../expedientes';
import { AREAS_MUNICIPALES } from '../../types/areas';
import { VerDocumentoBtn } from '../../documentos';
import { NavBar } from '../../components/common';
import './GestionArea.css';

type AccionActiva = null | 'aprobar' | 'rechazar' | 'derivar' | 'informe' | 'observar';

export function GestionArea() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { expediente, isLoading, error, recargar } = useExpediente(id);
  
  const [accionActiva, setAccionActiva] = useState<AccionActiva>(null);
  const [textoAccion, setTextoAccion] = useState('');
  const [areaDestino, setAreaDestino] = useState('');
  const [procesando, setProcesando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');

  if (isLoading) {
    return <div className="loading-state">Cargando expediente...</div>;
  }

  if (error || !expediente) {
    return (
      <div className="error-state">
        <p>{error || 'Expediente no encontrado'}</p>
        <button onClick={() => navigate('/operador')}>Volver</button>
      </div>
    );
  }

  const nombreUsuario = usuario ? `${usuario.nombre} ${usuario.apellido}` : '';

  const handleAprobar = async () => {
    if (!textoAccion.trim()) return;
    setProcesando(true);
    try {
      await expedientesService.aprobar(expediente.id, textoAccion, nombreUsuario);
      setMensajeExito('Expediente aprobado correctamente');
      limpiarFormulario();
      recargar();
    } finally {
      setProcesando(false);
    }
  };

  const handleRechazar = async () => {
    if (!textoAccion.trim()) return;
    setProcesando(true);
    try {
      await expedientesService.rechazar(expediente.id, textoAccion, nombreUsuario);
      setMensajeExito('Expediente rechazado');
      limpiarFormulario();
      recargar();
    } finally {
      setProcesando(false);
    }
  };

  const handleDerivar = async () => {
    if (!textoAccion.trim() || !areaDestino) return;
    setProcesando(true);
    try {
      await expedientesService.derivar(expediente.id, areaDestino, textoAccion, nombreUsuario);
      setMensajeExito(`Expediente derivado a ${areaDestino}`);
      limpiarFormulario();
      recargar();
    } finally {
      setProcesando(false);
    }
  };

  const handleInforme = async () => {
    if (!textoAccion.trim()) return;
    setProcesando(true);
    try {
      await expedientesService.agregarInforme(expediente.id, textoAccion, nombreUsuario);
      setMensajeExito('Informe agregado al expediente');
      limpiarFormulario();
      recargar();
    } finally {
      setProcesando(false);
    }
  };

  const handleObservar = async () => {
    if (!textoAccion.trim()) return;
    setProcesando(true);
    try {
      await expedientesService.observar(expediente.id, textoAccion, nombreUsuario);
      setMensajeExito('Observación enviada al ciudadano');
      limpiarFormulario();
      recargar();
    } finally {
      setProcesando(false);
    }
  };

  const limpiarFormulario = () => {
    setAccionActiva(null);
    setTextoAccion('');
    setAreaDestino('');
  };

  const formatFechaHora = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const puedeGestionar = expediente.estado === 'EN_PROCESO';
  const esDerivado = expediente.estado === 'DERIVADO';

  return (
    <div className="gestion-area">
      <NavBar volverA="/operador" volverLabel="Volver a bandeja" />

      {mensajeExito && (
        <div className="mensaje-exito">✓ {mensajeExito}</div>
      )}

      <div className="gestion-header">
        <div className="header-info">
          <span className="exp-numero">{expediente.numero}</span>
          <h2>{expediente.asunto}</h2>
          <div className="header-meta">
            <span className="exp-tipo">{TIPO_TRAMITE_CONFIG[expediente.tipo_tramite].label}</span>
            <span className="exp-area">Área: {expediente.area_actual}</span>
          </div>
        </div>
        <EstadoBadge estado={expediente.estado} />
      </div>

      <div className="gestion-grid">
        <div className="col-principal">
          <section className="gestion-section">
            <h3>Descripción del Trámite</h3>
            <p>{expediente.descripcion}</p>
          </section>

          <section className="gestion-section">
            <h3>Solicitante</h3>
            <div className="ciudadano-info">
              <span><strong>{expediente.ciudadano.nombre} {expediente.ciudadano.apellido}</strong></span>
              <span>CUIL: {expediente.ciudadano.cuil}</span>
            </div>
          </section>

          <section className="gestion-section">
            <h3>Documentación ({expediente.documentos.length})</h3>
            {expediente.documentos.length === 0 ? (
              <p className="sin-docs">Sin documentos</p>
            ) : (
              <ul className="docs-list">
                {expediente.documentos.map(doc => (
                  <li key={doc.id}>
                    <span>
                      {doc.tipo_mime?.startsWith('image/') ? '🖼️' : 
                       doc.tipo_mime === 'application/pdf' ? '📕' : '📄'}{' '}
                      {doc.nombre_original || doc.nombre}
                      {doc.tamaño && <small> ({(doc.tamaño / 1024).toFixed(0)} KB)</small>}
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

          {(puedeGestionar || esDerivado) && (
            <section className="gestion-section acciones-section">
              <h3>Acciones</h3>
              
              {esDerivado && (
                <div className="aviso-derivado">
                  Este expediente está derivado. Tomalo para poder gestionarlo.
                </div>
              )}

              {puedeGestionar && accionActiva === null && (
                <div className="acciones-grid">
                  <button className="btn-accion btn-aprobar" onClick={() => setAccionActiva('aprobar')}>
                    ✓ Aprobar
                  </button>
                  <button className="btn-accion btn-rechazar" onClick={() => setAccionActiva('rechazar')}>
                    ✗ Rechazar
                  </button>
                  <button className="btn-accion btn-derivar" onClick={() => setAccionActiva('derivar')}>
                    → Derivar
                  </button>
                  <button className="btn-accion btn-informe" onClick={() => setAccionActiva('informe')}>
                    📝 Agregar Informe
                  </button>
                  <button className="btn-accion btn-observar" onClick={() => setAccionActiva('observar')}>
                    ⚠ Observar
                  </button>
                </div>
              )}

              {accionActiva && (
                <div className="accion-form">
                  <h4>
                    {accionActiva === 'aprobar' && 'Aprobar Expediente'}
                    {accionActiva === 'rechazar' && 'Rechazar Expediente'}
                    {accionActiva === 'derivar' && 'Derivar a otra Área'}
                    {accionActiva === 'informe' && 'Agregar Informe Técnico'}
                    {accionActiva === 'observar' && 'Solicitar Corrección'}
                  </h4>

                  {accionActiva === 'derivar' && (
                    <div className="form-group">
                      <label>Área destino</label>
                      <select 
                        value={areaDestino} 
                        onChange={e => setAreaDestino(e.target.value)}
                        disabled={procesando}
                      >
                        <option value="">Seleccionar...</option>
                        {AREAS_MUNICIPALES
                          .filter(a => a.nombre !== expediente.area_actual)
                          .map(area => (
                            <option key={area.id} value={area.nombre}>{area.nombre}</option>
                          ))}
                      </select>
                    </div>
                  )}

                  <div className="form-group">
                    <label>
                      {accionActiva === 'aprobar' && 'Resolución'}
                      {accionActiva === 'rechazar' && 'Motivo del rechazo'}
                      {accionActiva === 'derivar' && 'Observaciones'}
                      {accionActiva === 'informe' && 'Contenido del informe'}
                      {accionActiva === 'observar' && 'Detalle de la observación'}
                    </label>
                    <textarea
                      value={textoAccion}
                      onChange={e => setTextoAccion(e.target.value)}
                      rows={4}
                      disabled={procesando}
                      placeholder={
                        accionActiva === 'aprobar' ? 'Ingrese la resolución de aprobación...' :
                        accionActiva === 'rechazar' ? 'Indique el motivo del rechazo...' :
                        accionActiva === 'derivar' ? 'Indique el motivo de la derivación...' :
                        accionActiva === 'informe' ? 'Escriba el informe técnico...' :
                        'Describa qué debe corregir el ciudadano...'
                      }
                    />
                  </div>

                  <div className="form-actions">
                    <button className="btn-cancelar" onClick={limpiarFormulario} disabled={procesando}>
                      Cancelar
                    </button>
                    <button 
                      className={`btn-confirmar btn-confirmar-${accionActiva}`}
                      onClick={() => {
                        if (accionActiva === 'aprobar') handleAprobar();
                        else if (accionActiva === 'rechazar') handleRechazar();
                        else if (accionActiva === 'derivar') handleDerivar();
                        else if (accionActiva === 'informe') handleInforme();
                        else if (accionActiva === 'observar') handleObservar();
                      }}
                      disabled={!textoAccion.trim() || (accionActiva === 'derivar' && !areaDestino) || procesando}
                    >
                      {procesando ? 'Procesando...' : 'Confirmar'}
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>

        <div className="col-historial">
          <section className="gestion-section">
            <h3>Historial</h3>
            <div className="timeline">
              {expediente.movimientos.slice().reverse().map(mov => (
                <div key={mov.id} className="timeline-item">
                  <div className="timeline-dot" />
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <EstadoBadge estado={mov.estado_nuevo} />
                      <span className="timeline-fecha">{formatFechaHora(mov.fecha)}</span>
                    </div>
                    <p className="timeline-obs">{mov.observacion}</p>
                    <span className="timeline-usuario">{mov.usuario}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
