import { useState } from 'react';
import { FileDown } from 'lucide-react';
import { generarReportePDF, type ReporteOpciones } from '../utils/pdf';

export default function BotonReporte({ opciones }: { opciones: ReporteOpciones }) {
  const [generando, setGenerando] = useState(false);

  const descargar = async () => {
    setGenerando(true);
    try {
      await generarReportePDF(opciones);
    } catch (error) {
      console.error(error);
      alert('No se pudo generar el PDF. Revisa la consola (F12).');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <button
      type="button"
      onClick={descargar}
      disabled={generando}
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
        cursor: generando ? 'wait' : 'pointer',
        boxShadow: '0 4px 12px rgba(236, 72, 153, 0.3)',
        whiteSpace: 'nowrap',
      }}
    >
      <FileDown size={16} /> {generando ? 'Generando...' : 'Descargar PDF'}
    </button>
  );
}