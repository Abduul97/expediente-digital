interface VerDocumentoProps {
  url: string;
  nombre: string;
  tipoMime?: string;
  className?: string;
}

export function VerDocumentoBtn({ url, nombre, tipoMime, className = '' }: VerDocumentoProps) {
  const handleClick = () => {
    if (tipoMime?.startsWith('image/')) {
      window.open(url, '_blank');
      return;
    }

    const link = document.createElement('a');
    link.href = url;
    link.download = nombre;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const esImagen = tipoMime?.startsWith('image/');

  return (
    <button 
      onClick={handleClick}
      className={className}
      title={esImagen ? 'Ver imagen' : 'Descargar archivo'}
    >
      {esImagen ? 'Ver' : 'Descargar'}
    </button>
  );
}
