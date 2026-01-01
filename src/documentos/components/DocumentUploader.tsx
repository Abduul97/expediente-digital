import { useState, useRef, type DragEvent, type ChangeEvent } from 'react';
import { documentosService } from '../services/documentosService';
import { EXTENSIONES_PERMITIDAS, MAX_TAMAÑO_MB, obtenerIconoTipo, formatearTamaño, type Documento } from '../types';
import './DocumentUploader.css';

interface DocumentUploaderProps {
  expedienteId: string;
  usuario: { id: string; nombre: string };
  onDocumentoSubido: (documento: Documento) => void;
  documentosExistentes?: Documento[];
}

interface ArchivoEnCola {
  id: string;
  archivo: File;
  estado: 'pendiente' | 'subiendo' | 'completado' | 'error';
  progreso: number;
  error?: string;
  documento?: Documento;
}

export function DocumentUploader({ 
  expedienteId, 
  usuario, 
  onDocumentoSubido,
  documentosExistentes = []
}: DocumentUploaderProps) {
  const [archivosEnCola, setArchivosEnCola] = useState<ArchivoEnCola[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const procesarArchivos = async (archivos: FileList | File[]) => {
    const nuevosArchivos: ArchivoEnCola[] = Array.from(archivos).map(archivo => ({
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      archivo,
      estado: 'pendiente' as const,
      progreso: 0,
    }));

    for (const item of nuevosArchivos) {
      const validacion = documentosService.validarArchivo(item.archivo);
      if (!validacion.valido) {
        item.estado = 'error';
        item.error = validacion.error;
      }
    }

    setArchivosEnCola(prev => [...prev, ...nuevosArchivos]);

    for (const item of nuevosArchivos) {
      if (item.estado === 'error') continue;

      setArchivosEnCola(prev =>
        prev.map(a => a.id === item.id ? { ...a, estado: 'subiendo', progreso: 30 } : a)
      );

      try {
        const documento = await documentosService.subir(item.archivo, expedienteId, usuario);
        
        setArchivosEnCola(prev =>
          prev.map(a => a.id === item.id ? { 
            ...a, 
            estado: 'completado', 
            progreso: 100,
            documento 
          } : a)
        );

        onDocumentoSubido(documento);
      } catch (error) {
        setArchivosEnCola(prev =>
          prev.map(a => a.id === item.id ? { 
            ...a, 
            estado: 'error', 
            error: error instanceof Error ? error.message : 'Error al subir'
          } : a)
        );
      }
    }
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files.length > 0) {
      procesarArchivos(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      procesarArchivos(e.target.files);
      e.target.value = '';
    }
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const quitarDeCola = (id: string) => {
    setArchivosEnCola(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="document-uploader">
      <div
        className={`drop-zone ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={EXTENSIONES_PERMITIDAS.join(',')}
          onChange={handleInputChange}
          style={{ display: 'none' }}
        />
        <div className="drop-zone-content">
          <span className="drop-icon">📎</span>
          <p className="drop-text">
            Arrastrá archivos aquí o <span className="link">hacé click para seleccionar</span>
          </p>
          <p className="drop-hint">
            PDF, JPG, PNG, DOC, DOCX - Máx {MAX_TAMAÑO_MB}MB por archivo
          </p>
        </div>
      </div>

      {archivosEnCola.length > 0 && (
        <div className="upload-queue">
          <h4>Archivos</h4>
          {archivosEnCola.map(item => (
            <div key={item.id} className={`queue-item ${item.estado}`}>
              <span className="queue-icon">{obtenerIconoTipo(item.archivo.type)}</span>
              <div className="queue-info">
                <span className="queue-nombre">{item.archivo.name}</span>
                <span className="queue-tamaño">{formatearTamaño(item.archivo.size)}</span>
                {item.estado === 'subiendo' && (
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${item.progreso}%` }} />
                  </div>
                )}
                {item.estado === 'error' && (
                  <span className="queue-error">{item.error}</span>
                )}
              </div>
              <div className="queue-status">
                {item.estado === 'subiendo' && <span className="status-subiendo">Subiendo...</span>}
                {item.estado === 'completado' && <span className="status-ok">✓</span>}
                {item.estado === 'error' && (
                  <button className="btn-quitar" onClick={() => quitarDeCola(item.id)}>✕</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {documentosExistentes.length > 0 && (
        <div className="documentos-existentes">
          <h4>Documentos adjuntos ({documentosExistentes.length})</h4>
          <ul className="docs-list">
            {documentosExistentes.map(doc => (
              <li key={doc.id}>
                <span className="doc-icon">{obtenerIconoTipo(doc.tipo_mime)}</span>
                <div className="doc-info">
                  <span className="doc-nombre">{doc.nombre_original}</span>
                  <span className="doc-meta">{formatearTamaño(doc.tamaño)}</span>
                </div>
                <a href={doc.url} target="_blank" rel="noopener noreferrer" className="btn-ver">
                  Ver
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
