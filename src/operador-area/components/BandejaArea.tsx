import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth';
import { expedientesService, EstadoBadge, TIPO_TRAMITE_CONFIG, type Expediente } from '../../expedientes';
import { NavBar } from '../../components/common';
import './BandejaArea.css';

const AREA_POR_ROL = 'Comercio';
const REFRESH_INTERVAL = 30000;

type TabActiva = 'pendientes' | 'en_proceso';

export function BandejaArea() {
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
      const data = await expedientesService.listarPorArea(AREA_POR_ROL);
      const filtrados = tabActiva === 'pendientes'
        ? data.filter(e => e.estado === 'DERIVADO')
        : data.filter(e => e.estado === 'EN_PROCESO');
      setExpedientes(filtrados);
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
      await expedientesService.tomarEnArea(id, `${usuario.nombre} ${usuario.apellido}`);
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
    });
  };

  const formatTiempoActualizacion = () => {
    if (segundosDesdeUpdate < 5) return 'Ahora';
    if (segundosDesdeUpdate < 60) return `Hace ${segundosDesdeUpdate} seg`;
    const minutos = Math.floor(segundosDesdeUpdate / 60);
    return `Hace ${minutos} min`;
  };

  return (
    <div className="bandeja-area">
      <NavBar />
      <div className="bandeja-header">
        <div className="header-left">
          <h2>Área de {AREA_POR_ROL}</h2>
          <span className="area-badge">{expedientes.length} expediente{expedientes.length !== 1 ? 's' : ''}</span>
        </div>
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
          Derivados
        </button>
        <button 
          className={`tab ${tabActiva === 'en_proceso' ? 'active' : ''}`}
          onClick={() => setTabActiva('en_proceso')}
        >
          En Proceso
        </button>
      </div>

      <div className="bandeja-content">
        {isLoading ? (
          <div className="loading-state">Cargando expedientes...</div>
        ) : expedientes.length === 0 ? (
          <div className="empty-state">
            {tabActiva === 'pendientes' 
              ? 'No hay expedientes derivados pendientes'
              : 'No hay expedientes en proceso'}
          </div>
        ) : (
          <table className="expedientes-table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Tipo</th>
                <th>Asunto</th>
                <th>Solicitante</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {expedientes.map(exp => (
                <tr key={exp.id}>
                  <td className="col-numero">{exp.numero}</td>
                  <td>
                    <span className="tipo-badge">
                      {TIPO_TRAMITE_CONFIG[exp.tipo_tramite].label}
                    </span>
                  </td>
                  <td className="col-asunto">{exp.asunto}</td>
                  <td>{exp.ciudadano.apellido}, {exp.ciudadano.nombre}</td>
                  <td><EstadoBadge estado={exp.estado} /></td>
                  <td>{formatFecha(exp.fecha_actualizacion)}</td>
                  <td className="col-acciones">
                    {tabActiva === 'pendientes' ? (
                      <>
                        <button 
                          className="btn-sm btn-ver"
                          onClick={() => navigate(`/operador/${exp.id}`)}
                        >
                          Ver
                        </button>
                        <button 
                          className="btn-sm btn-tomar"
                          onClick={() => handleTomar(exp.id)}
                          disabled={procesando === exp.id}
                        >
                          {procesando === exp.id ? '...' : 'Tomar'}
                        </button>
                      </>
                    ) : (
                      <button 
                        className="btn-sm btn-gestionar"
                        onClick={() => navigate(`/operador/${exp.id}`)}
                      >
                        Gestionar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
