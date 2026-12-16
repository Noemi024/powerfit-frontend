import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';

export interface ReporteOpciones {
  titulo: string;
  subtitulo?: string;
  columnas: string[];
  filas: (string | number)[][];
  resumen?: { etiqueta: string; valor: string }[];
  graficosIds?: string[];
  nombreArchivo: string;
}

const NEGRO: [number, number, number] = [20, 20, 20];
const ROSA: [number, number, number] = [236, 72, 153];
const BEIGE: [number, number, number] = [245, 239, 230];
const PLOMO: [number, number, number] = [74, 74, 79];

export async function crearDocumentoPDF(op: ReporteOpciones) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const ancho = doc.internal.pageSize.getWidth();
  const altoPagina = doc.internal.pageSize.getHeight();

  // Encabezado negro con logo
  doc.setFillColor(...NEGRO);
  doc.rect(0, 0, ancho, 26, 'F');
  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text('Power', 14, 16);
  const anchoPower = doc.getTextWidth('Power');
  doc.setTextColor(...ROSA);
  doc.text('Fit', 14 + anchoPower, 16);
  doc.setFontSize(9);
  doc.setTextColor(...BEIGE);
  doc.text('PowerFit Gym · Sistema de Gestión', 14, 22);

  // Título y datos del reporte
  doc.setTextColor(...NEGRO);
  doc.setFontSize(15);
  doc.text(op.titulo, 14, 37);
  doc.setFontSize(9);
  doc.setTextColor(...PLOMO);
  if (op.subtitulo) doc.text(op.subtitulo, 14, 43);
  doc.text(`Generado: ${new Date().toLocaleString('es-BO')}`, 14, 48);

  let y = 54;

  // Indicadores de resumen
  if (op.resumen?.length) {
    doc.setFontSize(10);
    doc.setTextColor(...NEGRO);
    op.resumen.forEach((r, i) => {
      doc.text(`${r.etiqueta}: ${r.valor}`, 14, y + i * 5.5);
    });
    y += op.resumen.length * 5.5 + 4;
  }

  // Gráficos capturados desde la pantalla
  for (const id of op.graficosIds ?? []) {
    const el = document.getElementById(id);
    if (!el) continue;
    const canvas = await html2canvas(el, { backgroundColor: '#2a2a2f', scale: 2 });
    const anchoImg = ancho - 28;
    const altoImg = (canvas.height * anchoImg) / canvas.width;
    if (y + altoImg > altoPagina - 20) {
      doc.addPage();
      y = 15;
    }
    doc.addImage(canvas.toDataURL('image/png'), 'PNG', 14, y, anchoImg, altoImg);
    y += altoImg + 6;
  }

  // Tabla de datos
  autoTable(doc, {
    startY: y,
    head: [op.columnas],
    body: op.filas.map((f) => f.map(String)),
    theme: 'striped',
    headStyles: { fillColor: ROSA, textColor: 255 },
    alternateRowStyles: { fillColor: BEIGE },
    styles: { fontSize: 9 },
  });

  // Número de página
  const total = doc.getNumberOfPages();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(...PLOMO);
    doc.text(`Página ${i} de ${total}`, ancho - 14, altoPagina - 8, { align: 'right' });
  }

  return doc;
}

export async function imprimirYDescargarPDF(op: ReporteOpciones) {
  const doc = await crearDocumentoPDF(op);

  // Abre el diálogo de impresión del navegador usando el PDF generado
  const blobUrl = URL.createObjectURL(doc.output('blob'));
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.src = blobUrl;

  document.body.appendChild(iframe);

  await new Promise<void>((resolve) => {
    iframe.onload = () => {
      setTimeout(() => {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
        resolve();
      }, 250);
    };
  });

  // Descarga el archivo PDF después de lanzar la impresión
  doc.save(`${op.nombreArchivo}.pdf`);

  setTimeout(() => {
    document.body.removeChild(iframe);
    URL.revokeObjectURL(blobUrl);
  }, 2000);
}