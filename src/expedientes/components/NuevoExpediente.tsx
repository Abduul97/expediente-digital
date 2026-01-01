import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { expedientesService } from '../services/expedientesService';
import { TIPO_TRAMITE_CONFIG, type TipoTramite } from '../types';
import { DocumentUploader, type Documento } from '../../documentos';
import { NavBar } from '../../components/common';
import './NuevoExpediente.css';

export function NuevoExpediente() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  
  const [tipoTramite, setTipoTramite] = useState<TipoTramite | ''>('');
  const [asunto, setAsunto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [documentos, setDocumentos] = useState<Documento[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleDocumentoSubido = (documento: Documento) => {
    setDocumentos(prev => [...prev, documento]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!tipoTramite || !asunto || !descripcion) {
      setError('Completá todos los campos');
      return;
    }

    if (!usuario) return;

    setIsSubmitting(true);
    setError('');

    try {
      const expediente = await expedientesService.crear(
        { tipo_tramite: tipoTramite, asunto, descripcion, documentos },
        { 
          id: usuario.id, 
          nombre: usuario.nombre, 
          apellido: usuario.apellido, 
          cuil: usuario.cuil 
        }
      );
      navigate(`/expedientes/${expediente.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al crear el trámite');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="nuevo-expediente">
      <NavBar volverA="/expedientes" volverLabel="Volver a mis trámites" />

      <div className="form-container">
        <h2>Nuevo Trámite</h2>
        
        <form onSubmit={handleSubmit}>
          {error && <div className="form-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="tipo">Tipo de Trámite</label>
            <select
              id="tipo"
              value={tipoTramite}
              onChange={e => setTipoTramite(e.target.value as TipoTramite)}
              disabled={isSubmitting}
              required
            >
              <option value="">Seleccioná un tipo</option>
              {Object.entries(TIPO_TRAMITE_CONFIG).map(([key, config]) => (
                <option key={key} value={key}>
                  {config.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="asunto">Asunto</label>
            <input
              id="asunto"
              type="text"
              value={asunto}
              onChange={e => setAsunto(e.target.value)}
              placeholder="Breve descripción del trámite"
              disabled={isSubmitting}
              required
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              value={descripcion}
              onChange={e => setDescripcion(e.target.value)}
              placeholder="Detallá tu solicitud o reclamo"
              disabled={isSubmitting}
              required
              rows={5}
            />
          </div>

          <div className="form-group">
            <label>Documentos Adjuntos</label>
            {usuario && (
              <DocumentUploader
                expedienteId="nuevo"
                usuario={{ id: usuario.id, nombre: `${usuario.nombre} ${usuario.apellido}` }}
                onDocumentoSubido={handleDocumentoSubido}
                documentosExistentes={documentos}
              />
            )}
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn-cancelar"
              onClick={() => navigate('/expedientes')}
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-enviar"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Enviando...' : 'Iniciar Trámite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
