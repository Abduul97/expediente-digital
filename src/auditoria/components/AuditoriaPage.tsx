import { useState } from 'react';
import { useAuditoria } from '../hooks/useAuditoria';
import { ACCION_CONFIG, type TipoAccion, type TipoEntidad } from '../types';
import { NavBar } from '../../components/common';
import './AuditoriaPage.css';

const ACCIONES: TipoAccion[] = [
  'LOGIN', 'LOGOUT', 'CREAR_EXPEDIENTE', 'CAMBIO_ESTADO', 
  'TOMAR_EXPEDIENTE', 'DERIVAR', 'APROBAR', 'RECHAZAR', 
  'OBSERVAR', 'AGREGAR_INFORME', 'VER_EXPEDIENTE', 'VER_DOCUMENTO'
];

const ENTIDADES: TipoEntidad[] = ['EXPEDIENTE', 'USUARIO', 'DOCUMENTO', 'SISTEMA'];

export function AuditoriaPage() {
  const [filtrosTemp, setFiltrosTemp] = useState({
    expediente_numero: '',
    accion: '' as TipoAccion | '',
    entidad: '' as TipoEntidad | '',
    fecha_desde: '',
    fecha_hasta: '',
  });

  const {
    registros,
    pagina,
    total,
    paginas,
    isLoading,
    setPagina,
    aplicarFiltros,
    limpiarFiltros,
    exportar,
  } = useAuditoria();

  const handleBuscar = () => {
    aplicarFiltros({
      expediente_numero: filtrosTemp.expediente_numero || undefined,
      accion: filtrosTemp.accion || undefined,
      entidad: filtrosTemp.entidad || undefined,
      fecha_desde: filtrosTemp.fecha_desde ? `${filtrosTemp.fecha_desde}T00:00:00Z` : undefined,
      fecha_hasta: filtrosTemp.fecha_hasta ? `${filtrosTemp.fecha_hasta}T23:59:59Z` : undefined,
    });
  };

  const handleLimpiar = () => {
    setFiltrosTemp({
      expediente_numero: '',
      accion: '',
      entidad: '',
      fecha_desde: '',
      fecha_hasta: '',
    });
    limpiarFiltros();
  };

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="auditoria-page">
      <NavBar />
      <div className="page-header">
        <h2>Registro de Auditoría</h2>
        <button className="btn-exportar" onClick={exportar}>
          📥 Exportar CSV
        </button>
      </div>

      <div className="filtros-panel">
        <div className="filtros-grid">
          <div className="filtro-group">
            <label>Nro. Expediente</label>
            <input
              type="text"
              placeholder="EXP-2024-..."
              value={filtrosTemp.expediente_numero}
              onChange={e => setFiltrosTemp(f => ({ ...f, expediente_numero: e.target.value }))}
            />
          </div>

          <div className="filtro-group">
            <label>Acción</label>
            <select
              value={filtrosTemp.accion}
              onChange={e => setFiltrosTemp(f => ({ ...f, accion: e.target.value as TipoAccion }))}
            >
              <option value="">Todas</option>
              {ACCIONES.map(a => (
                <option key={a} value={a}>{ACCION_CONFIG[a].label}</option>
              ))}
            </select>
          </div>

          <div className="filtro-group">
            <label>Entidad</label>
            <select
              value={filtrosTemp.entidad}
              onChange={e => setFiltrosTemp(f => ({ ...f, entidad: e.target.value as TipoEntidad }))}
            >
              <option value="">Todas</option>
              {ENTIDADES.map(e => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>

          <div className="filtro-group">
            <label>Desde</label>
            <input
              type="date"
              value={filtrosTemp.fecha_desde}
              onChange={e => setFiltrosTemp(f => ({ ...f, fecha_desde: e.target.value }))}
            />
          </div>

          <div className="filtro-group">
            <label>Hasta</label>
            <input
              type="date"
              value={filtrosTemp.fecha_hasta}
              onChange={e => setFiltrosTemp(f => ({ ...f, fecha_hasta: e.target.value }))}
            />
          </div>

          <div className="filtro-actions">
            <button className="btn-buscar" onClick={handleBuscar}>Buscar</button>
            <button className="btn-limpiar" onClick={handleLimpiar}>Limpiar</button>
          </div>
        </div>
      </div>

      <div className="resultados-info">
        {total} registro{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}
      </div>

      <div className="tabla-container">
        {isLoading ? (
          <div className="loading-state">Cargando registros...</div>
        ) : registros.length === 0 ? (
          <div className="empty-state">No se encontraron registros</div>
        ) : (
          <table className="auditoria-tabla">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Acción</th>
                <th>Expediente</th>
                <th>Detalle</th>
                <th>IP</th>
              </tr>
            </thead>
            <tbody>
              {registros.map(reg => {
                const config = ACCION_CONFIG[reg.accion];
                return (
                  <tr key={reg.id}>
                    <td className="col-fecha">{formatFecha(reg.fecha)}</td>
                    <td>{reg.usuario_nombre}</td>
                    <td>
                      <span className="rol-badge">{reg.usuario_rol}</span>
                    </td>
                    <td>
                      <span 
                        className="accion-badge"
                        style={{ backgroundColor: config.color }}
                      >
                        {config.label}
                      </span>
                    </td>
                    <td className="col-expediente">
                      {reg.entidad_numero || '-'}
                    </td>
                    <td className="col-detalle">{reg.detalle}</td>
                    <td className="col-ip">{reg.ip}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {paginas > 1 && (
        <div className="paginacion">
          <button 
            disabled={pagina === 1}
            onClick={() => setPagina(p => p - 1)}
          >
            ← Anterior
          </button>
          <span>Página {pagina} de {paginas}</span>
          <button 
            disabled={pagina === paginas}
            onClick={() => setPagina(p => p + 1)}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
