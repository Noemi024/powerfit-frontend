import React, { useState } from 'react';
import { Printer, X } from 'lucide-react';
import { imprimirYDescargarPDF, type ReporteOpciones } from '../utils/pdf';

interface BotonReportePDFProps {
  opciones: ReporteOpciones;
  textoBoton?: string;
}

export const BotonReportePDF: React.FC<BotonReportePDFProps> = ({
  opciones,
  textoBoton = 'Reportes PDF',
}) => {
  const [abierto, setAbierto] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImprimirYDescargar = async () => {
    try {
      setProcesando(true);
      setError(null);
      await imprimirYDescargarPDF(opciones);
      setAbierto(false);
    } catch (err) {
      console.error(err);
      setError('No se pudo preparar o descargar el PDF. Revisa la consola (F12).');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null);
          setAbierto(true);
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.4rem',
          backgroundColor: '#ec4899',
          color: '#ffffff',
          border: 'none',
          borderRadius: '8px',
          padding: '0.55rem 1rem',
          fontWeight: 'bold',
          fontSize: '0.85rem',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)',
          whiteSpace: 'nowrap',
        }}
      >
        <Printer size={16} /> {textoBoton}
      </button>

      {abierto && (
        <div
          onClick={() => !procesando && setAbierto(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.65)',
            padding: '1rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              backgroundColor: '#2a2a2f',
              color: '#f5efe6',
              border: '1px solid #4a4a4f',
              borderRadius: '12px',
              padding: '1.25rem',
              boxShadow: '0 12px 30px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid #4a4a4f',
                paddingBottom: '0.75rem',
              }}
            >
              <h3 style={{ margin: 0, fontSize: '1.05rem', color: '#ffffff' }}>
                Imprimir y descargar reporte
              </h3>
              <button
                type="button"
                disabled={procesando}
                onClick={() => setAbierto(false)}
                aria-label="Cerrar"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#cfc6b8',
                  cursor: procesando ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  padding: 0,
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div style={{ margin: '1rem 0', fontSize: '0.88rem', color: '#cfc6b8', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              <div>
                <strong style={{ color: '#ffffff' }}>Reporte:</strong> {opciones.titulo}
              </div>
              {opciones.subtitulo && (
                <div>
                  <strong style={{ color: '#ffffff' }}>Detalle:</strong> {opciones.subtitulo}
                </div>
              )}
              <div>
                <strong style={{ color: '#ffffff' }}>Filas:</strong> {opciones.filas.length} ·{' '}
                <strong style={{ color: '#ffffff' }}>Columnas:</strong> {opciones.columnas.length}
              </div>
              <div>
                <strong style={{ color: '#ffffff' }}>Archivo:</strong>{' '}
                <span style={{ color: '#f9a8d4' }}>{opciones.nombreArchivo}.pdf</span>
              </div>
            </div>

            {error && (
              <div
                style={{
                  marginBottom: '0.9rem',
                  padding: '0.6rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #fb7185',
                  backgroundColor: 'rgba(251, 113, 133, 0.12)',
                  color: '#fb7185',
                  fontSize: '0.82rem',
                }}
              >
                {error}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '0.5rem',
                borderTop: '1px solid #4a4a4f',
                paddingTop: '0.9rem',
              }}
            >
              <button
                type="button"
                disabled={procesando}
                onClick={() => setAbierto(false)}
                style={{
                  backgroundColor: 'transparent',
                  color: '#f5efe6',
                  border: '1px solid #4a4a4f',
                  borderRadius: '8px',
                  padding: '0.55rem 0.95rem',
                  fontWeight: 'bold',
                  fontSize: '0.85rem',
                  cursor: procesando ? 'not-allowed' : 'pointer',
                }}
              >
                Cancelar
              </button>

              <button
                type="button"
                disabled={procesando}
                onClick={handleImprimirYDescargar}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: '#ec4899',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '0.55rem 1rem',
                  fontWeight: 'bold',
                  fontSize: '0.85rem',
                  cursor: procesando ? 'wait' : 'pointer',
                  boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)',
                }}
              >
                <Printer size={15} />
                {procesando ? 'Preparando...' : 'Imprimir PDF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};