import type { EstadoExpediente } from '../types';
import { ESTADO_CONFIG } from '../types';
import './EstadoBadge.css';

interface EstadoBadgeProps {
  estado: EstadoExpediente;
}

export function EstadoBadge({ estado }: EstadoBadgeProps) {
  const config = ESTADO_CONFIG[estado];
  
  return (
    <span 
      className="estado-badge"
      style={{ backgroundColor: config.color }}
    >
      {config.label}
    </span>
  );
}
