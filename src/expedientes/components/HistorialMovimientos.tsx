import { ESTADO_CONFIG, TIPO_MOVIMIENTO_CONFIG, type MovimientoExpediente } from '../types';
import './HistorialMovimientos.css';

interface HistorialMovimientosProps {
  movimientos: MovimientoExpediente[];
  mostrarDetalle?: boolean;
}

export function HistorialMovimientos({ movimientos, mostrarDetalle = true }: HistorialMovimientosProps) {
  const movimientosOrdenados = [...movimientos].reverse();

  const formatFechaHora = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const calcularTiempoRelativo = (fecha: string): string => {
    const ahora = new Date();
    const fechaMov = new Date(fecha);
    const diffMs = ahora.getTime() - fechaMov.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 60) return `Hace ${diffMins} minuto${diffMins !== 1 ? 's' : ''}`;
    if (diffHoras < 24) return `Hace ${diffHoras} hora${diffHoras !== 1 ? 's' : ''}`;
    if (diffDias === 1) return 'Ayer';
    if (diffDias < 7) return `Hace ${diffDias} días`;
    if (diffDias < 30) return `Hace ${Math.floor(diffDias / 7)} semana${Math.floor(diffDias / 7) !== 1 ? 's' : ''}`;
    return `Hace ${Math.floor(diffDias / 30)} mes${Math.floor(diffDias / 30) !== 1 ? 'es' : ''}`;
  };

  const calcularDuracionEnEstado = (movActual: MovimientoExpediente, index: number): string | null => {
    if (index === 0) return null;
    
    const movAnterior = movimientosOrdenados[index - 1];
    const diffMs = new Date(movActual.fecha).getTime() - new Date(movAnterior.fecha).getTime();
    const diffHoras = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHoras < 1) return 'menos de 1 hora';
    if (diffHoras < 24) return `${diffHoras} hora${diffHoras !== 1 ? 's' : ''}`;
    return `${diffDias} día${diffDias !== 1 ? 's' : ''}`;
  };

  const getTipoMovimiento = (mov: MovimientoExpediente) => {
    if (mov.tipo) return TIPO_MOVIMIENTO_CONFIG[mov.tipo];
    
    if (!mov.estado_anterior) return TIPO_MOVIMIENTO_CONFIG.INICIO;
    if (mov.estado_nuevo === 'DERIVADO') return TIPO_MOVIMIENTO_CONFIG.DERIVAR;
    if (mov.estado_nuevo === 'APROBADO') return TIPO_MOVIMIENTO_CONFIG.APROBAR;
    if (mov.estado_nuevo === 'RECHAZADO') return TIPO_MOVIMIENTO_CONFIG.RECHAZAR;
    if (mov.estado_nuevo === 'OBSERVADO') return TIPO_MOVIMIENTO_CONFIG.OBSERVAR;
    if (mov.estado_nuevo === 'EN_PROCESO' || mov.estado_nuevo === 'EN_REVISION') return TIPO_MOVIMIENTO_CONFIG.TOMAR;
    return TIPO_MOVIMIENTO_CONFIG.CAMBIO_ESTADO;
  };

  return (
    <div className="historial-movimientos">
      <div className="historial-timeline">
        {movimientosOrdenados.map((mov, index) => {
          const tipoMov = getTipoMovimiento(mov);
          const duracion = calcularDuracionEnEstado(mov, index);
          const esUltimo = index === 0;

          return (
            <div key={mov.id} className={`historial-item ${esUltimo ? 'ultimo' : ''}`}>
              <div className="historial-linea">
                <div 
                  className="historial-icono"
                  style={{ background: tipoMov.color }}
                  title={tipoMov.label}
                >
                  {tipoMov.icono}
                </div>
                {index < movimientosOrdenados.length - 1 && (
                  <div className="historial-conector" />
                )}
              </div>

              <div className="historial-contenido">
                <div className="historial-cabecera">
                  <span className="historial-tipo">{tipoMov.label}</span>
                  <span className="historial-tiempo">{calcularTiempoRelativo(mov.fecha)}</span>
                </div>

                {mostrarDetalle && mov.estado_anterior && (
                  <div className="historial-transicion">
                    <span 
                      className="estado-badge"
                      style={{ 
                        background: `${ESTADO_CONFIG[mov.estado_anterior].color}20`,
                        color: ESTADO_CONFIG[mov.estado_anterior].color
                      }}
                    >
                      {ESTADO_CONFIG[mov.estado_anterior].label}
                    </span>
                    <span className="flecha">→</span>
                    <span 
                      className="estado-badge"
                      style={{ 
                        background: `${ESTADO_CONFIG[mov.estado_nuevo].color}20`,
                        color: ESTADO_CONFIG[mov.estado_nuevo].color
                      }}
                    >
                      {ESTADO_CONFIG[mov.estado_nuevo].label}
                    </span>
                    {duracion && (
                      <span className="duracion-estado">
                        Estuvo {duracion} en estado anterior
                      </span>
                    )}
                  </div>
                )}

                {mov.observacion && (
                  <p className="historial-observacion">"{mov.observacion}"</p>
                )}

                <div className="historial-meta">
                  <span className="meta-usuario">
                    👤 {mov.usuario}
                    {mov.rol_usuario && <span className="rol">({mov.rol_usuario})</span>}
                  </span>
                  {mov.area_destino && mov.area_origen !== mov.area_destino && (
                    <span className="meta-area">
                      {mov.area_origen ? `${mov.area_origen} → ` : ''}{mov.area_destino}
                    </span>
                  )}
                  {mov.documentos_adjuntos && mov.documentos_adjuntos > 0 && (
                    <span className="meta-docs">
                      📎 {mov.documentos_adjuntos} documento{mov.documentos_adjuntos !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                <div className="historial-fecha-exacta">
                  {formatFechaHora(mov.fecha)}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
