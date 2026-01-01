import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { expedientesService, EstadoBadge, TIPO_TRAMITE_CONFIG, type Expediente } from '../../expedientes';
import { NavBar } from '../../components/common';
import './BandejaEntrada.css';

type TabActiva = 'pendientes' | 'en_revision';
const REFRESH_INTERVAL = 30000;

export function BandejaEntrada() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [tabActiva, setTabActiva] = useState<TabActiva>('pendientes');
  const [expedientes, setExpedientes] = useState<Expediente[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [procesando, setProcesando] = useState<string | null>(null);
  const [segundosDesdeUpdate, setSegundosDesdeUpdate] = useState(0);
  const intervalRef = useRef<number | null>(null);

  const cargarExpedientes = useCallback(async (silencioso = false) => {
    if (!silencioso) setIsLoading(true);
    try {
      const estados = tabActiva === 'pendientes' 
        ? ['INICIADO'] 
        : ['EN_REVISION'];
      const data = await expedientesService.listarPorEstados(estados as any);
      setExpedientes(data);
      setSegundosDesdeUpdate(0);
    } finally {
      if (!silencioso) setIsLoading(false);
    }
  }, [tabActiva]);

  useEffect(() => {
    cargarExpedientes();
  }, [cargarExpedientes]);

  useEffect(() => {
    intervalRef.current = window.setInterval(() => {
      cargarExpedientes(true);
    }, REFRESH_INTERVAL);

    const contadorInterval = window.setInterval(() => {
      setSegundosDesdeUpdate(prev => prev + 1);
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      clearInterval(contadorInterval);
    };
  }, [cargarExpedientes]);

  const handleRefresh = () => {
    cargarExpedientes(false);
  };

  const handleTomar = async (id: string) => {
    if (!usuario) return;
    setProcesando(id);
    try {
      await expedientesService.tomarExpediente(id, `${usuario.nombre} ${usuario.apellido}`);
      await cargarExpedientes();
    } finally {
      setProcesando(null);
    }
  };

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatTiempoActualizacion = () => {
    if (segundosDesdeUpdate < 5) return 'Ahora';
    if (segundosDesdeUpdate < 60) return `Hace ${segundosDesdeUpdate} seg`;
    const minutos = Math.floor(segundosDesdeUpdate / 60);
    return `Hace ${minutos} min`;
  };

  const pendientesCount = expedientes.length;

  return (
    <div className="bandeja-entrada">
      <NavBar />
      <div className="bandeja-header">
        <h2>Mesa de Entradas</h2>
        <div className="refresh-info">
          <span className="ultima-actualizacion">
            {formatTiempoActualizacion()}
          </span>
          <button 
            className="btn-refresh" 
            onClick={handleRefresh}
            disabled={isLoading}
            title="Actualizar"
          >
            🔄
          </button>
        </div>
      </div>

      <div className="bandeja-tabs">
        <button 
          className={`tab ${tabActiva === 'pendientes' ? 'active' : ''}`}
          onClick={() => setTabActiva('pendientes')}
        >
          Pendientes de Revisión
          {tabActiva !== 'pendientes' && pendientesCount > 0 && (
            <span className="tab-badge">{pendientesCount}</span>
          )}
        </button>
        <button 
          className={`tab ${tabActiva === 'en_revision' ? 'active' : ''}`}
          onClick={() => setTabActiva('en_revision')}
        >
          En Revisión
        </button>
      </div>

      <div className="bandeja-content">
        {isLoading ? (
          <div className="loading-state">Cargando expedientes...</div>
        ) : expedientes.length === 0 ? (
          <div className="empty-state">
            {tabActiva === 'pendientes' 
              ? 'No hay expedientes pendientes de revisión'
              : 'No hay expedientes en revisión'}
          </div>
        ) : (
          <div className="expedientes-grid">
            {expedientes.map(exp => (
              <div key={exp.id} className="expediente-card">
                <div className="card-top">
                  <span className="exp-numero">{exp.numero}</span>
                  <EstadoBadge estado={exp.estado} />
                </div>
                
                <h3 className="exp-asunto">{exp.asunto}</h3>
                
                <div className="exp-meta">
                  <span className="exp-tipo">
                    {TIPO_TRAMITE_CONFIG[exp.tipo_tramite].label}
                  </span>
                  <span className="exp-fecha">
                    {formatFecha(exp.fecha_inicio)}
                  </span>
                </div>

                <div className="exp-ciudadano">
                  <strong>Solicitante:</strong> {exp.ciudadano.nombre} {exp.ciudadano.apellido}
                  <br />
                  <small>CUIL: {exp.ciudadano.cuil}</small>
                </div>

                <div className="exp-docs">
                  📎 {exp.documentos.length} documento{exp.documentos.length !== 1 ? 's' : ''}
                </div>

                <div className="card-actions">
                  <button 
                    className="btn-ver"
                    onClick={() => navigate(`/mesa-entradas/${exp.id}`)}
                  >
                    Ver Detalle
                  </button>
                  {tabActiva === 'pendientes' && (
                    <button 
                      className="btn-tomar"
                      onClick={() => handleTomar(exp.id)}
                      disabled={procesando === exp.id}
                    >
                      {procesando === exp.id ? 'Tomando...' : 'Tomar'}
                    </button>
                  )}
                  {tabActiva === 'en_revision' && (
                    <button 
                      className="btn-gestionar"
                      onClick={() => navigate(`/mesa-entradas/${exp.id}`)}
                    >
                      Gestionar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
