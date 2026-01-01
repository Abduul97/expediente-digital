import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { busquedaService, type FiltrosBusqueda } from '../busquedaService';
import { EstadoBadge, ESTADO_CONFIG, TIPO_TRAMITE_CONFIG, type Expediente, type EstadoExpediente, type TipoTramite } from '../../expedientes';
import { AREAS_MUNICIPALES } from '../../types/areas';
import { NavBar } from '../../components/common';
import './BusquedaPage.css';

const ESTADOS = Object.keys(ESTADO_CONFIG) as EstadoExpediente[];
const TIPOS = Object.keys(TIPO_TRAMITE_CONFIG) as TipoTramite[];

export function BusquedaPage() {
  const navigate = useNavigate();
  const [filtros, setFiltros] = useState<FiltrosBusqueda>({});
  const [resultados, setResultados] = useState<Expediente[]>([]);
  const [total, setTotal] = useState(0);
  const [filtrosAplicados, setFiltrosAplicados] = useState(0);
  const [buscando, setBuscando] = useState(false);
  const [buscado, setBuscado] = useState(false);
  const [mostrarFiltros, setMostrarFiltros] = useState(true);

  const handleChange = (campo: keyof FiltrosBusqueda, valor: string) => {
    setFiltros(prev => ({ ...prev, [campo]: valor }));
  };

  const handleBuscar = useCallback(async () => {
    setBuscando(true);
    try {
      const resultado = await busquedaService.buscar(filtros);
      setResultados(resultado.expedientes);
      setTotal(resultado.total);
      setFiltrosAplicados(resultado.filtrosAplicados);
      setBuscado(true);
    } finally {
      setBuscando(false);
    }
  }, [filtros]);

  const handleLimpiar = () => {
    setFiltros({});
    setResultados([]);
    setTotal(0);
    setFiltrosAplicados(0);
    setBuscado(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBuscar();
    }
  };

  const formatFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  return (
    <div className="busqueda-page">
      <NavBar />
      <div className="busqueda-header">
        <h2>Búsqueda de Expedientes</h2>
        <button 
          className="btn-toggle-filtros"
          onClick={() => setMostrarFiltros(!mostrarFiltros)}
        >
          {mostrarFiltros ? 'Ocultar filtros' : 'Mostrar filtros'}
        </button>
      </div>

      {mostrarFiltros && (
        <div className="filtros-panel">
          <div className="filtro-principal">
            <input
              type="text"
              placeholder="Buscar por número, asunto, descripción o ciudadano..."
              value={filtros.texto || ''}
              onChange={e => handleChange('texto', e.target.value)}
              onKeyDown={handleKeyDown}
              className="input-busqueda"
            />
            <button 
              className="btn-buscar"
              onClick={handleBuscar}
              disabled={buscando}
            >
              {buscando ? 'Buscando...' : '🔍 Buscar'}
            </button>
          </div>

          <div className="filtros-avanzados">
            <div className="filtros-grid">
              <div className="filtro-group">
                <label>Nro. Expediente</label>
                <input
                  type="text"
                  placeholder="EXP-2024-..."
                  value={filtros.numero || ''}
                  onChange={e => handleChange('numero', e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>

              <div className="filtro-group">
                <label>Estado</label>
                <select
                  value={filtros.estado || ''}
                  onChange={e => handleChange('estado', e.target.value)}
                >
                  <option value="">Todos</option>
                  {ESTADOS.map(estado => (
                    <option key={estado} value={estado}>
                      {ESTADO_CONFIG[estado].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filtro-group">
                <label>Tipo de Trámite</label>
                <select
                  value={filtros.tipo_tramite || ''}
                  onChange={e => handleChange('tipo_tramite', e.target.value)}
                >
                  <option value="">Todos</option>
                  {TIPOS.map(tipo => (
                    <option key={tipo} value={tipo}>
                      {TIPO_TRAMITE_CONFIG[tipo].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filtro-group">
                <label>Área Actual</label>
                <select
                  value={filtros.area || ''}
                  onChange={e => handleChange('area', e.target.value)}
                >
                  <option value="">Todas</option>
                  {AREAS_MUNICIPALES.map(area => (
                    <option key={area.id} value={area.nombre}>
                      {area.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filtro-group">
                <label>CUIL Ciudadano</label>
                <input
                  type="text"
                  placeholder="20304050607"
                  value={filtros.ciudadano_cuil || ''}
                  onChange={e => handleChange('ciudadano_cuil', e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>

              <div className="filtro-group">
                <label>Nombre Ciudadano</label>
                <input
                  type="text"
                  placeholder="Nombre o apellido"
                  value={filtros.ciudadano_nombre || ''}
                  onChange={e => handleChange('ciudadano_nombre', e.target.value)}
                  onKeyDown={handleKeyDown}
                />
              </div>

              <div className="filtro-group">
                <label>Fecha Desde</label>
                <input
                  type="date"
                  value={filtros.fecha_desde || ''}
                  onChange={e => handleChange('fecha_desde', e.target.value)}
                />
              </div>

              <div className="filtro-group">
                <label>Fecha Hasta</label>
                <input
                  type="date"
                  value={filtros.fecha_hasta || ''}
                  onChange={e => handleChange('fecha_hasta', e.target.value)}
                />
              </div>
            </div>

            <div className="filtros-actions">
              <button className="btn-limpiar" onClick={handleLimpiar}>
                Limpiar filtros
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="resultados-section">
        {buscado && (
          <div className="resultados-info">
            <span>
              {total} expediente{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}
              {filtrosAplicados > 0 && ` (${filtrosAplicados} filtro${filtrosAplicados !== 1 ? 's' : ''} aplicado${filtrosAplicados !== 1 ? 's' : ''})`}
            </span>
          </div>
        )}

        {buscando ? (
          <div className="loading-state">Buscando expedientes...</div>
        ) : !buscado ? (
          <div className="empty-state">
            <p>Usá los filtros de arriba para buscar expedientes</p>
          </div>
        ) : resultados.length === 0 ? (
          <div className="empty-state">
            <p>No se encontraron expedientes con los filtros aplicados</p>
          </div>
        ) : (
          <div className="resultados-lista">
            {resultados.map(exp => (
              <div 
                key={exp.id} 
                className="resultado-card"
                onClick={() => navigate(`/expedientes/${exp.id}`)}
              >
                <div className="resultado-header">
                  <span className="resultado-numero">{exp.numero}</span>
                  <EstadoBadge estado={exp.estado} />
                </div>
                <h3 className="resultado-asunto">{exp.asunto}</h3>
                <p className="resultado-descripcion">{exp.descripcion}</p>
                <div className="resultado-meta">
                  <span className="meta-tipo">
                    {TIPO_TRAMITE_CONFIG[exp.tipo_tramite].label}
                  </span>
                  <span className="meta-ciudadano">
                    {exp.ciudadano.apellido}, {exp.ciudadano.nombre}
                  </span>
                  {exp.area_actual && (
                    <span className="meta-area">📍 {exp.area_actual}</span>
                  )}
                  <span className="meta-fecha">
                    {formatFecha(exp.fecha_inicio)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
