import React, { useState } from 'react';
import { generarReportePDF, type ReporteOpciones } from '../utils/pdf';

interface BotonReportePDFProps {
  opciones: ReporteOpciones;
  textoBoton?: string;
}

export const BotonReportePDF: React.FC<BotonReportePDFProps> = ({
  opciones,
  textoBoton = 'Reportes PDF',
}) => {
  const [abierto, setAbierto] = useState(false);
  const [generando, setGenerando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImprimirPDF = async () => {
    try {
      setGenerando(true);
      setError(null);
      await generarReportePDF(opciones);
      setAbierto(false);
    } catch (err) {
      console.error(err);
      setError('No se pudo generar el PDF. Inténtalo de nuevo.');
    } finally {
      setGenerando(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-medium transition cursor-pointer"
      >
        {textoBoton}
      </button>

      {abierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => !generando && setAbierto(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-zinc-900 text-zinc-100 border border-zinc-700 p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-lg font-semibold">Vista previa del reporte</h3>
              <button
                type="button"
                disabled={generando}
                onClick={() => setAbierto(false)}
                className="text-zinc-400 hover:text-white text-xl leading-none cursor-pointer disabled:opacity-50"
                aria-label="Cerrar"
              >
                &times;
              </button>
            </div>

            <div className="my-4 space-y-2 text-sm text-zinc-300">
              <p>
                <span className="text-zinc-400">Título:</span>{' '}
                <strong className="text-white">{opciones.titulo}</strong>
              </p>
              {opciones.subtitulo && (
                <p>
                  <span className="text-zinc-400">Subtítulo:</span> {opciones.subtitulo}
                </p>
              )}
              <p>
                <span className="text-zinc-400">Registros en tabla:</span>{' '}
                {opciones.filas.length} filas · {opciones.columnas.length} columnas
              </p>
              <p>
                <span className="text-zinc-400">Archivo:</span>{' '}
                <code className="text-pink-400">{opciones.nombreArchivo}.pdf</code>
              </p>
            </div>

            {error && (
              <p className="mb-3 text-sm text-red-400 bg-red-950/50 border border-red-800/60 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
              <button
                type="button"
                disabled={generando}
                onClick={() => setAbierto(false)}
                className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm transition cursor-pointer disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={generando}
                onClick={handleImprimirPDF}
                className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-sm font-medium transition cursor-pointer disabled:opacity-50"
              >
                {generando ? 'Generando PDF...' : 'Imprimir PDF'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};