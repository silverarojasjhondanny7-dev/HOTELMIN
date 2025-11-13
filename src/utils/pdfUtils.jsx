// utils/pdfUtils.js
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

export const generateGuestHistoryPDF = (data, startDate, endDate) => {
  try {
    const doc = new jsPDF('landscape', 'mm', 'a4');
    
    // Colores del tema - Paleta moderna y vibrante
    const primaryColor = [41, 128, 185];     // Azul vibrante #2980b9
    const accentColor = [52, 152, 219];      // Azul claro #3498db
    const textColor = [44, 62, 80];          // Gris azulado oscuro #2c3e50
    const secondaryColor = [127, 140, 141];  // Gris medio #7f8c8d
    const successColor = [39, 174, 96];      // Verde #27ae60
    const warningColor = [243, 156, 18];     // Naranja #f39c12
    
    // Configuración de fuentes
    doc.setFont('helvetica');
    
    // FONDO DEGRADADO DEL HEADER
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    
    // Header con fondo degradado simulado
    doc.setFillColor(41, 128, 185);
    doc.rect(0, 0, pageWidth, 35, 'F');
    doc.setFillColor(52, 152, 219);
    doc.rect(0, 28, pageWidth, 7, 'F');
    
    // HEADER PRINCIPAL
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('HISTORIAL DE HUÉSPEDES', pageWidth / 2, 18, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('HOTEL • Experiencia Premium', pageWidth / 2, 26, { align: 'center' });
    
    // Información del reporte
    doc.setFontSize(9);
    doc.setTextColor(44, 62, 80);
    const reportDate = format(new Date(), 'dd MMMM yyyy', { locale: es });
    const periodText = `Reporte generado: ${reportDate} | Período: ${format(new Date(startDate), 'dd/MM/yyyy')} - ${format(new Date(endDate), 'dd/MM/yyyy')}`;
    doc.text(periodText, pageWidth / 2, 45, { align: 'center' });
    
    // Línea decorativa
    doc.setDrawColor(52, 152, 219);
    doc.setLineWidth(1);
    doc.line(40, 50, pageWidth - 40, 50);
    
    // TABLA DE DATOS
    const tableData = data.map(guest => [
      guest.IDHuesped || 'N/A',
      guest.tipoDocumento || 'N/A',
      guest.nombres || 'N/A',
      guest.apellidos || 'N/A',
      guest.procedencia || 'N/A',
      guest.totalStays || '0',
      guest.firstStay ? format(new Date(guest.firstStay), 'dd/MM/yyyy') : 'N/A',
      guest.lastStay ? format(new Date(guest.lastStay), 'dd/MM/yyyy') : 'N/A',
      guest.totalNights || '0',
      `S/ ${(guest.totalSpent || 0).toLocaleString('es-PE', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`
    ]);
    
    // Tabla con mejor diseño
    autoTable(doc, {
      startY: 60,
      head: [['Documento', 'Tipo Doc.', 'Nombres', 'Apellidos', 'Procedencia', 'Estancias', 'Primera Visita', 'Última Visita', 'Noches', 'Total Gastado']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: 'bold',
        halign: 'center',
        valign: 'middle',
        cellPadding: 3
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [44, 62, 80],
        cellPadding: 2.5,
        lineColor: [189, 195, 199],
        lineWidth: 0.1
      },
      alternateRowStyles: {
        fillColor: [248, 249, 250]
      },
      margin: { left: 20, right: 20, top: 60, bottom: 30 },
      tableWidth: 'auto',
      columnStyles: {
        0: { cellWidth: 26, halign: 'center' },
        1: { cellWidth: 22, halign: 'center' },
        2: { cellWidth: 32, halign: 'left' },
        3: { cellWidth: 32, halign: 'left' },
        4: { cellWidth: 30, halign: 'center' },
        5: { cellWidth: 22, halign: 'center' },
        6: { cellWidth: 26, halign: 'center' },
        7: { cellWidth: 26, halign: 'center' },
        8: { cellWidth: 22, halign: 'center' },
        9: { cellWidth: 32, halign: 'right', fontStyle: 'bold' }
      }
    });
  
    // FOOTER
    doc.setDrawColor(52, 152, 219);
    doc.setLineWidth(0.5);
    doc.line(20, pageHeight - 25, pageWidth - 20, pageHeight - 25);
    
    doc.setFontSize(8);
    doc.setTextColor(127, 140, 141);
    doc.text(`Sistema de Gestión Hotelera Premium • ${new Date().getFullYear()}`, 20, pageHeight - 15);
    doc.text('Página 1', pageWidth - 20, pageHeight - 15, { align: 'right' });
    
    return doc;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Error al generar el PDF: ' + error.message);
  }
};

export const generateRevenuePDF = (data, startDate, endDate) => {
  try {
    const doc = new jsPDF('landscape', 'mm', 'a4');
    
    // Colores del tema - Misma paleta que el reporte anterior
    const primaryColor = [41, 128, 185];     // Azul vibrante #2980b9
    const accentColor = [52, 152, 219];      // Azul claro #3498db
    const textColor = [44, 62, 80];          // Gris azulado oscuro #2c3e50
    const secondaryColor = [127, 140, 141];  // Gris medio #7f8c8d
    const successColor = [39, 174, 96];      // Verde #27ae60
    const warningColor = [243, 156, 18];     // Naranja #f39c12
    
    // Configuración de fuentes
    doc.setFont('helvetica');
    
    // FONDO DEGRADADO DEL HEADER
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    
    // Header con fondo degradado simulado
    doc.setFillColor(41, 128, 185);
    doc.rect(0, 0, pageWidth, 35, 'F');
    doc.setFillColor(52, 152, 219);
    doc.rect(0, 28, pageWidth, 7, 'F');
    
    // HEADER PRINCIPAL
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('REPORTE DE INGRESOS', pageWidth / 2, 18, { align: 'center' });
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('HOTEL • Análisis Financiero', pageWidth / 2, 26, { align: 'center' });
    
    // Información del reporte
    doc.setFontSize(9);
    doc.setTextColor(44, 62, 80);
    const reportDate = format(new Date(), 'dd MMMM yyyy', { locale: es });
    const periodText = `Reporte generado: ${reportDate} | Período: ${format(new Date(startDate), 'dd/MM/yyyy')} - ${format(new Date(endDate), 'dd/MM/yyyy')}`;
    doc.text(periodText, pageWidth / 2, 45, { align: 'center' });
    
    // Línea decorativa
    doc.setDrawColor(52, 152, 219);
    doc.setLineWidth(1);
    doc.line(40, 50, pageWidth - 40, 50);
    
    // TABLA DE DATOS
    const tableData = data.map(item => [
      item.paymentDate ? format(new Date(item.paymentDate), 'dd/MM/yyyy') : 'N/A',
      item.transactions || '0',
      `S/ ${(item.dailyRevenue || 0).toLocaleString('es-PE', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`,
      item.IDEstancia || 'N/A',
      item.rooms || 'N/A',
      item.guests || 'N/A'
    ]);
    
    // Tabla con mejor diseño
    autoTable(doc, {
      startY: 60,
      head: [['Fecha', 'Transacciones', 'Ingresos Diarios', 'ID Estancia', 'Habitaciones', 'Huéspedes']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: 'bold',
        halign: 'center',
        valign: 'middle',
        cellPadding: 3
      },
      bodyStyles: {
        fontSize: 9,
        textColor: [44, 62, 80],
        cellPadding: 2.5,
        lineColor: [189, 195, 199],
        lineWidth: 0.1
      },
      alternateRowStyles: {
        fillColor: [248, 249, 250]
      },
      margin: { left: 20, right: 20, top: 60, bottom: 30 },
      tableWidth: 'auto',
      columnStyles: {
        0: { cellWidth: 35, halign: 'center' },
        1: { cellWidth: 35, halign: 'center' },
        2: { cellWidth: 45, halign: 'right', fontStyle: 'bold' },
        3: { cellWidth: 35, halign: 'center' },
        4: { cellWidth: 40, halign: 'center' },
        5: { cellWidth: 40, halign: 'center' }
      }
    });
      
    // FOOTER
    doc.setDrawColor(52, 152, 219);
    doc.setLineWidth(0.5);
    doc.line(20, pageHeight - 25, pageWidth - 20, pageHeight - 25);
    
    doc.setFontSize(8);
    doc.setTextColor(127, 140, 141);
    doc.text(`Sistema de Gestión Hotelera Premium • ${new Date().getFullYear()}`, 20, pageHeight - 15);
    doc.text('Página 1', pageWidth - 20, pageHeight - 15, { align: 'right' });
    
    return doc;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Error al generar el PDF: ' + error.message);
  }
};