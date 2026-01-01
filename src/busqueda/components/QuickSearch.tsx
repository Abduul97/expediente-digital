import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { busquedaService } from '../busquedaService';
import { EstadoBadge, type Expediente } from '../../expedientes';
import './QuickSearch.css';

export function QuickSearch() {
  const navigate = useNavigate();
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState<Expediente[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    if (texto.trim().length < 2) {
      setResultados([]);
      setIsOpen(false);
      return;
    }

    timeoutRef.current = window.setTimeout(async () => {
      setBuscando(true);
      try {
        const resultado = await busquedaService.buscar({ texto });
        setResultados(resultado.expedientes.slice(0, 5));
        setIsOpen(true);
      } finally {
        setBuscando(false);
      }
    }, 300);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [texto]);

  const handleSelect = (id: string) => {
    setIsOpen(false);
    setTexto('');
    navigate(`/expedientes/${id}`);
  };

  const handleVerTodos = () => {
    setIsOpen(false);
    navigate(`/busqueda?q=${encodeURIComponent(texto)}`);
    setTexto('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && texto.trim()) {
      handleVerTodos();
    }
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="quick-search" ref={containerRef}>
      <div className="search-input-wrapper">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          placeholder="Buscar expediente..."
          value={texto}
          onChange={e => setTexto(e.target.value)}
          onFocus={() => texto.trim().length >= 2 && setIsOpen(true)}
          onKeyDown={handleKeyDown}
        />
        {buscando && <span className="search-loading">...</span>}
      </div>

      {isOpen && (
        <div className="search-dropdown">
          {resultados.length === 0 ? (
            <div className="search-empty">No se encontraron resultados</div>
          ) : (
            <>
              {resultados.map(exp => (
                <div 
                  key={exp.id} 
                  className="search-result"
                  onClick={() => handleSelect(exp.id)}
                >
                  <div className="result-main">
                    <span className="result-numero">{exp.numero}</span>
                    <span className="result-asunto">{exp.asunto}</span>
                  </div>
                  <EstadoBadge estado={exp.estado} />
                </div>
              ))}
              <button className="search-ver-todos" onClick={handleVerTodos}>
                Ver todos los resultados →
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
