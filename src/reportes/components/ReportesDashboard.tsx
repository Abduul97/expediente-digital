import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { reportesService, type ReporteCompleto, type FiltroReporte } from '../services/reportesService';
import { ESTADO_CONFIG, TIPO_TRAMITE_CONFIG, EstadoBadge } from '../../expedientes';
import { NavBar } from '../../components/common';
import './ReportesDashboard.css';

const MESES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

export function ReportesDashboard() {
  const navigate = useNavigate();
  const [reporte, setReporte] = useState<ReporteCompleto | null>(null);
  const [cargando, setCargando] = useState(true);
  const [filtro, setFiltro] = useState<FiltroReporte>({ periodo: 'total' });
  const [mesSeleccionado, setMesSeleccionado] = useState(new Date().getMonth());
  const [anioSeleccionado, setAnioSeleccionado] = useState(new Date().getFullYear());

  useEffect(() => {
    cargarReporte();
  }, [filtro]);

  const cargarReporte = async () => {
    setCargando(true);
    try {
      const data = await reportesService.obtenerReporte(filtro);
      setReporte(data);
    } finally {
      setCargando(false);
    }
  };

  const handlePeriodoChange = (periodo: FiltroReporte['periodo']) => {
    if (periodo === 'mes_especifico') {
      setFiltro({ periodo, mes: mesSeleccionado, anio: anioSeleccionado });
    } else {
      setFiltro({ periodo });
    }
  };

  const handleMesEspecificoChange = () => {
    setFiltro({ periodo: 'mes_especifico', mes: mesSeleccionado, anio: anioSeleccionado });
  };

  if (cargando && !reporte) {
    return <div className="loading-state">Cargando métricas...</div>;
  }

  if (!reporte) return null;

  const maxArea = Math.max(...reporte.porArea.map(a => a.cantidad), 1);
  const maxTendencia = Math.max(
    ...reporte.tendencia.map(t => Math.max(t.ingresados, t.resueltos)),
    1
  );

  return (
    <div className="reportes-dashboard">
      <NavBar />
      <div className="reportes-header">
        <h2>Dashboard de Gestión</h2>
        <div className="filtro-periodo">
          <button 
            className={filtro.periodo === 'hoy' ? 'active' : ''} 
            onClick={() => handlePeriodoChange('hoy')}
          >
            Hoy
          </button>
          <button 
            className={filtro.periodo === 'semana' ? 'active' : ''} 
            onClick={() => handlePeriodoChange('semana')}
          >
            Semana
          </button>
          <button 
            className={filtro.periodo === 'mes' ? 'active' : ''} 
            onClick={() => handlePeriodoChange('mes')}
          >
            Este mes
          </button>
          <button 
            className={filtro.periodo === 'total' ? 'active' : ''} 
            onClick={() => handlePeriodoChange('total')}
          >
            Total
          </button>
          <div className="mes-especifico">
            <select 
              value={mesSeleccionado} 
              onChange={e => setMesSeleccionado(Number(e.target.value))}
            >
              {MESES.map((mes, i) => (
                <option key={i} value={i}>{mes}</option>
              ))}
            </select>
            <select 
              value={anioSeleccionado} 
              onChange={e => setAnioSeleccionado(Number(e.target.value))}
            >
              {[2024, 2025, 2026].map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <button onClick={handleMesEspecificoChange}>Filtrar</button>
          </div>
        </div>
      </div>

      {filtro.periodo !== 'total' && (
        <div className="periodo-activo">
          Mostrando: <strong>{reporte.periodoDescripcion}</strong>
        </div>
      )}

      <section className="kpis-section">
        <div className="kpi-card principal">
          <span className="kpi-valor">{reporte.kpis.totalActivos}</span>
          <span className="kpi-label">Expedientes Activos</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-valor">{reporte.kpis.ingresadosHoy}</span>
          <span className="kpi-label">Ingresados Hoy</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-valor">{reporte.kpis.ingresadosSemana}</span>
          <span className="kpi-label">Esta Semana</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-valor">{reporte.kpis.ingresadosMes}</span>
          <span className="kpi-label">Este Mes</span>
        </div>
        <div className="kpi-card success">
          <span className="kpi-valor">{reporte.kpis.resueltosMes}</span>
          <span className="kpi-label">Resueltos (Mes)</span>
        </div>
        <div className="kpi-card info">
          <span className="kpi-valor">{reporte.kpis.promedioDiasResolucion}d</span>
          <span className="kpi-label">Promedio Resolución</span>
        </div>
      </section>

      <div className="charts-grid">
        <section className="chart-card">
          <h3>Por Estado</h3>
          <div className="estado-bars">
            {reporte.porEstado.map(item => (
              <div key={item.estado} className="estado-bar-item">
                <div className="estado-bar-header">
                  <span 
                    className="estado-dot" 
                    style={{ background: ESTADO_CONFIG[item.estado].color }}
                  />
                  <span className="estado-nombre">{ESTADO_CONFIG[item.estado].label}</span>
                  <span className="estado-cantidad">{item.cantidad}</span>
                </div>
                <div className="estado-bar-track">
                  <div 
                    className="estado-bar-fill" 
                    style={{ 
                      width: `${item.porcentaje}%`,
                      background: ESTADO_CONFIG[item.estado].color 
                    }}
                  />
                </div>
                <span className="estado-porcentaje">{item.porcentaje}%</span>
              </div>
            ))}
          </div>
        </section>

        <section className="chart-card">
          <h3>Por Tipo de Trámite</h3>
          <div className="tipo-list">
            {reporte.porTipoTramite.map(item => (
              <div key={item.tipo} className="tipo-item">
                <div className="tipo-header">
                  <span className="tipo-nombre">{TIPO_TRAMITE_CONFIG[item.tipo].label}</span>
                  <span className="tipo-cantidad">{item.cantidad}</span>
                </div>
                <div className="tipo-bar-track">
                  <div 
                    className="tipo-bar-fill" 
                    style={{ width: `${item.porcentaje}%` }}
                  />
                </div>
                <span className="tipo-porcentaje">{item.porcentaje}%</span>
              </div>
            ))}
          </div>
        </section>

        <section className="chart-card">
          <h3>Carga por Área</h3>
          {reporte.porArea.length === 0 ? (
            <p className="empty-chart">Sin expedientes asignados a áreas</p>
          ) : (
            <div className="area-bars">
              {reporte.porArea.map(item => (
                <div key={item.area} className="area-bar-item">
                  <span className="area-nombre">{item.area}</span>
                  <div className="area-bar-container">
                    <div 
                      className="area-bar-fill pendientes" 
                      style={{ width: `${(item.pendientes / maxArea) * 100}%` }}
                      title={`Pendientes: ${item.pendientes}`}
                    />
                    <div 
                      className="area-bar-fill proceso" 
                      style={{ width: `${(item.enProceso / maxArea) * 100}%` }}
                      title={`En proceso: ${item.enProceso}`}
                    />
                  </div>
                  <span className="area-total">{item.cantidad}</span>
                </div>
              ))}
              <div className="area-legend">
                <span><i className="legend-dot pendientes"></i> Pendientes</span>
                <span><i className="legend-dot proceso"></i> En proceso</span>
              </div>
            </div>
          )}
        </section>

        <section className="chart-card">
          <h3>Tendencia (Últimos 6 meses)</h3>
          <div className="tendencia-chart">
            {reporte.tendencia.map(item => (
              <div key={item.periodo} className="tendencia-col">
                <div className="tendencia-bars">
                  <div 
                    className="tendencia-bar ingresados" 
                    style={{ height: `${(item.ingresados / maxTendencia) * 100}%` }}
                    title={`Ingresados: ${item.ingresados}`}
                  >
                    {item.ingresados > 0 && <span>{item.ingresados}</span>}
                  </div>
                  <div 
                    className="tendencia-bar resueltos" 
                    style={{ height: `${(item.resueltos / maxTendencia) * 100}%` }}
                    title={`Resueltos: ${item.resueltos}`}
                  >
                    {item.resueltos > 0 && <span>{item.resueltos}</span>}
                  </div>
                </div>
                <span className="tendencia-label">{item.periodo}</span>
              </div>
            ))}
          </div>
          <div className="tendencia-legend">
            <span><i className="legend-dot ingresados"></i> Ingresados</span>
            <span><i className="legend-dot resueltos"></i> Resueltos</span>
          </div>
        </section>
      </div>

      <section className="chart-card full-width">
        <h3>Rendimiento por Operador</h3>
        {reporte.porOperador.length === 0 ? (
          <p className="empty-chart">Sin datos de operadores</p>
        ) : (
          <table className="operadores-table">
            <thead>
              <tr>
                <th>Operador</th>
                <th>Tomados</th>
                <th>Resueltos</th>
                <th>Aprobados</th>
                <th>Rechazados</th>
                <th>Prom. Días</th>
              </tr>
            </thead>
            <tbody>
              {reporte.porOperador.map(op => (
                <tr key={op.nombre}>
                  <td>{op.nombre}</td>
                  <td>{op.tomados}</td>
                  <td className="highlight">{op.resueltos}</td>
                  <td className="success">{op.aprobados}</td>
                  <td className="danger">{op.rechazados}</td>
                  <td>{op.promedioDias > 0 ? `${op.promedioDias}d` : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="chart-card full-width">
        <h3>Expedientes Críticos (Mayor antigüedad)</h3>
        {reporte.expedientesCriticos.length === 0 ? (
          <p className="empty-chart">No hay expedientes críticos</p>
        ) : (
          <table className="criticos-table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Asunto</th>
                <th>Estado</th>
                <th>Área</th>
                <th>Días sin movimiento</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reporte.expedientesCriticos.map(exp => (
                <tr key={exp.id} className={exp.diasSinMovimiento > 7 ? 'warning' : ''}>
                  <td className="numero">{exp.numero}</td>
                  <td className="asunto">{exp.asunto}</td>
                  <td><EstadoBadge estado={exp.estado} /></td>
                  <td>{exp.area || '-'}</td>
                  <td className={exp.diasSinMovimiento > 14 ? 'danger' : exp.diasSinMovimiento > 7 ? 'warning-text' : ''}>
                    {exp.diasSinMovimiento}d
                  </td>
                  <td>
                    <button 
                      className="btn-ver"
                      onClick={() => navigate(`/expedientes/${exp.id}`)}
                    >
                      Ver
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
