// pages/admin/reports.js
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { 
  format, 
  subDays, 
  isAfter, 
  isBefore, 
  isEqual, 
  eachDayOfInterval, 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek 
} from 'date-fns';
import { saveAs } from 'file-saver';
import * as XLSX from 'xlsx';
import { generateGuestHistoryPDF, generateRevenuePDF } from '@/utils/pdfUtils';
import styles from '@/styles/reports.module.css';
import Dashboard from './Menu';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faFileExcel,
  faFilePdf,
  faFileAlt,
  faChartLine,
  faUsers,
  faMoneyBillWave,
  faCalendarAlt,
  faDownload,
  faSearch,
  faSpinner,
  faCheckCircle,
  faExclamationCircle,
  faChevronLeft,
  faChevronRight
} from '@fortawesome/free-solid-svg-icons';

// Componente del calendario personalizado
const DateRangeCalendar = ({ startDate, endDate, onDateSelect, disabled = false }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectingStart, setSelectingStart] = useState(true);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const handleDateClick = (date) => {
    if (disabled) return;

    if (selectingStart) {
      onDateSelect(date, null);
      setSelectingStart(false);
    } else {
      if (isBefore(date, startDate)) {
        onDateSelect(date, null);
        setSelectingStart(false);
      } else {
        onDateSelect(startDate, date);
        setSelectingStart(true);
      }
    }
  };

  const isDateInRange = (date) => {
    if (!startDate || !endDate) return false;
    return (isEqual(date, startDate) || isEqual(date, endDate) || 
            (isAfter(date, startDate) && isBefore(date, endDate)));
  };

  const isStartDate = (date) => startDate && isEqual(date, startDate);
  const isEndDate = (date) => endDate && isEqual(date, endDate);
  const isCurrentMonth = (date) => date.getMonth() === currentMonth.getMonth();

  const goToPreviousMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  return (
    <div className={styles.calendarContainer}>
      <div className={styles.calendarHeader}>
        <button 
          type="button" 
          onClick={goToPreviousMonth}
          className={styles.calendarNavButton}
          disabled={disabled}
        >
          <FontAwesomeIcon icon={faChevronLeft} />
        </button>
        <h3 className={styles.calendarTitle}>
          {format(currentMonth, 'MMMM yyyy')}
        </h3>
        <button 
          type="button" 
          onClick={goToNextMonth}
          className={styles.calendarNavButton}
          disabled={disabled}
        >
          <FontAwesomeIcon icon={faChevronRight} />
        </button>
      </div>
      
      <div className={styles.calendarGrid}>
        <div className={styles.calendarWeekdays}>
          {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(day => (
            <div key={day} className={styles.calendarWeekday}>{day}</div>
          ))}
        </div>
        
        <div className={styles.calendarDays}>
          {calendarDays.map(date => (
            <button
              key={date.toISOString()}
              type="button"
              onClick={() => handleDateClick(date)}
              disabled={disabled}
              className={`${styles.calendarDay} 
                ${!isCurrentMonth(date) ? styles.calendarDayOtherMonth : ''}
                ${isStartDate(date) ? styles.calendarDayStart : ''}
                ${isEndDate(date) ? styles.calendarDayEnd : ''}
                ${isDateInRange(date) ? styles.calendarDayInRange : ''}
                ${disabled ? styles.calendarDayDisabled : ''}`}
            >
              {format(date, 'd')}
            </button>
          ))}
        </div>
      </div>
      
      <div className={styles.calendarStatus}>
        {selectingStart ? (
          <span>Selecciona la fecha de inicio</span>
        ) : (
          <span>Selecciona la fecha de fin</span>
        )}
      </div>
    </div>
  );
};

const ReportsPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [reportType, setReportType] = useState('guest-history');
  const [startDate, setStartDate] = useState(() => subDays(new Date(), 30));
  const [endDate, setEndDate] = useState(() => new Date());
  const [reportData, setReportData] = useState([]);
  const [successMessage, setSuccessMessage] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  const handleDateSelect = (start, end) => {
    setStartDate(start);
    setEndDate(end);
  };

  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!startDate || !endDate) {
        throw new Error('Selecciona un rango de fechas válido');
      }
      
      if (isAfter(startDate, endDate)) {
        throw new Error('La fecha final no puede ser anterior a la fecha inicial');
      }
      
      const formattedStartDate = format(startDate, 'yyyy-MM-dd');
      const formattedEndDate = format(endDate, 'yyyy-MM-dd');
      
      const response = await fetch(
        `/api/reports?reportType=${reportType}&startDate=${formattedStartDate}&endDate=${formattedEndDate}`
      );
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Respuesta no exitosa del servidor');
      }
      
      setReportData(data.data || []);
      setSuccessMessage('Datos cargados correctamente');
      setTimeout(() => setSuccessMessage(''), 3000);
      
    } catch (err) {
      console.error('Error fetching report data:', err);
      setError(err.message || 'Error al obtener los datos del reporte');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && startDate && endDate) {
      fetchReportData();
    }
  }, [user, reportType, startDate, endDate]);

  const formatDateSafely = (dateValue) => {
    if (!dateValue) return 'N/A';
    
    try {
      const date = new Date(dateValue);
      if (isNaN(date.getTime())) return 'N/A';
      return format(date, 'dd/MM/yyyy');
    } catch (error) {
      return 'N/A';
    }
  };

  const exportToExcel = () => {
    if (!reportData || reportData.length === 0) return;
    
    let worksheetData = [];
    
    if (reportType === 'guest-history') {
      worksheetData = reportData.map(guest => ({
        'Documento': guest.IDHuesped,
        'Tipo Documento': guest.tipoDocumento,
        'Nombres': guest.nombres,
        'Apellidos': guest.apellidos,
        'Procedencia': guest.procedencia,
        'Teléfono': guest.telefono || 'N/A',
        'Estancias': guest.totalStays,
        'Primera Visita': formatDateSafely(guest.firstStay),
        'Última Visita': formatDateSafely(guest.lastStay),
        'Noches Totales': guest.totalNights,
        'Total Gastado': guest.totalSpent || '0.00',
        'Habitaciones Frecuentes': guest.habitacionesFrecuentes || 'N/A'
      }));
    } else if (reportType === 'revenue') {
      // Manejar ambos formatos de datos para ingresos
      const dailyData = Array.isArray(reportData) ? reportData : reportData.dailyRevenue;
      
      worksheetData = dailyData.map(item => ({
        'Fecha': formatDateSafely(item.paymentDate),
        'Transacciones': item.transactions,
        'Ingresos': item.dailyRevenue || '0.00',
        'ID Estancia': item.IDEstancia || 'N/A',
        'Habitaciones': item.rooms || 'N/A',
        'Huéspedes': item.guests || 'N/A'
      }));
    }
    
    const worksheet = XLSX.utils.json_to_sheet(worksheetData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reporte");
    
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    let fileName = reportType === 'guest-history' 
      ? `Historial_Huespedes_${format(new Date(), 'yyyyMMdd_HHmm')}.xlsx`
      : `Reporte_Ingresos_${format(new Date(), 'yyyyMMdd_HHmm')}.xlsx`;
    
    saveAs(data, fileName);
    setSuccessMessage('Archivo Excel exportado correctamente');
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const exportToPDF = async () => {
    if (!reportData || reportData.length === 0) {
      setError('No hay datos para exportar');
      return;
    }
    
    try {
      setPdfLoading(true);
      setError(null);
      
      const formattedStartDate = format(startDate, 'yyyy-MM-dd');
      const formattedEndDate = format(endDate, 'yyyy-MM-dd');
      
      let doc;
      let fileName;
      
      if (reportType === 'guest-history') {
        doc = generateGuestHistoryPDF(reportData, formattedStartDate, formattedEndDate);
        fileName = `Historial_Huespedes_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf`;
      } else if (reportType === 'revenue') {
        doc = generateRevenuePDF(reportData, formattedStartDate, formattedEndDate);
        fileName = `Reporte_Ingresos_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf`;
      }
      
      if (doc) {
        doc.save(fileName);
        setSuccessMessage('PDF generado y descargado correctamente');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
      
    } catch (err) {
      console.error('Error generating PDF:', err);
      setError(`Error al generar el PDF: ${err.message}`);
    } finally {
      setPdfLoading(false);
    }
  };

  const getReportTitle = () => {
    switch (reportType) {
      case 'guest-history': return 'Historial de Huéspedes';
      case 'revenue': return 'Reporte de Ingresos';
      default: return 'Reporte';
    }
  };

  const getReportIcon = () => {
    switch (reportType) {
      case 'guest-history': return faUsers;
      case 'revenue': return faMoneyBillWave;
      default: return faFileAlt;
    }
  };

  if (!user) {
    return (
      <div className={styles.loadingContainer}>
        <FontAwesomeIcon icon={faSpinner} spin />
        <span>Cargando...</span>
      </div>
    );
  }

  return (
    <div>
      <Dashboard />
      <div className={styles.container}>
        <div className={styles.headerRow}>
          <h1 className={styles.title}>
            <FontAwesomeIcon icon={faFileAlt} /> Reportes del Sistema
          </h1>
        </div>
        
        {successMessage && (
          <div className={styles.successMessage}>
            <FontAwesomeIcon icon={faCheckCircle} /> {successMessage}
          </div>
        )}
        
        {error && (
          <div className={styles.errorMessage}>
            <FontAwesomeIcon icon={faExclamationCircle} /> {error}
          </div>
        )}
        
        <div className={styles.filterContainer}>
          <div className={styles.filterGroup}>
            <label htmlFor="reportType">
              <FontAwesomeIcon icon={faChartLine} /> Tipo de Reporte:
            </label>
            <select
              id="reportType"
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className={styles.selectInput}
              disabled={loading}
            >
              <option value="guest-history">Historial de Huéspedes</option>
              <option value="revenue">Reporte de Ingresos</option>
            </select>
          </div>
          
          <div className={styles.filterGroup}>
            <label>
              <FontAwesomeIcon icon={faCalendarAlt} /> Rango de Fechas:
            </label>
            <div className={styles.dateRangeDisplay}>
              <span>
                {startDate && endDate 
                  ? `${format(startDate, 'dd/MM/yyyy')} - ${format(endDate, 'dd/MM/yyyy')}`
                  : 'Selecciona un rango de fechas'
                }
              </span>
              <button 
                type="button"
                onClick={() => setShowCalendar(!showCalendar)}
                className={styles.calendarToggleButton}
                disabled={loading}
              >
                <FontAwesomeIcon icon={faCalendarAlt} />
              </button>
            </div>
            
            {showCalendar && (
              <DateRangeCalendar 
                startDate={startDate}
                endDate={endDate}
                onDateSelect={handleDateSelect}
                disabled={loading}
              />
            )}
          </div>
          
          <button 
            onClick={fetchReportData} 
            className={styles.searchButton}
            disabled={loading || !startDate || !endDate}
          >
            {loading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin /> Cargando...
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faSearch} /> Buscar
              </>
            )}
          </button>
        </div>
        
        <div className={styles.actionButtons}>
          <button 
            onClick={exportToExcel} 
            className={styles.actionButton}
            disabled={loading || reportData.length === 0}
          >
            <FontAwesomeIcon icon={faFileExcel} /> Exportar a Excel
          </button>
          
          <button 
            onClick={exportToPDF} 
            className={styles.actionButton}
            disabled={loading || reportData.length === 0 || pdfLoading}
          >
            <FontAwesomeIcon icon={faFilePdf} /> 
            {pdfLoading ? ' Generando PDF...' : ' Exportar a PDF'}
          </button>
        </div>
        
        <div className={styles.tableContainer}>
          <h2 className={styles.tableTitle}>
            <FontAwesomeIcon icon={getReportIcon()} /> {getReportTitle()} 
            <span className={styles.recordCount}> ({reportData.length} registros)</span>
          </h2>
          
          {loading ? (
            <div className={styles.loading}>
              <FontAwesomeIcon icon={faSpinner} spin />
              <span>Cargando datos del reporte...</span>
            </div>
          ) : reportData.length === 0 ? (
            <div className={styles.noDataMessage}>
              No hay datos para mostrar con los filtros seleccionados
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    {reportType === 'guest-history' ? (
                      <>
                        <th>Documento</th>
                        <th>Tipo Doc.</th>
                        <th>Nombre Completo</th>
                        <th>Procedencia</th>
                        <th>Teléfono</th>
                        <th>Estancias</th>
                        <th>Noches</th>
                        <th>Total Gastado</th>
                        <th>Primera Visita</th>
                        <th>Última Visita</th>
                      </>
                    ) : (
                      <>
                        <th>Fecha</th>
                        <th>Transacciones</th>
                        <th>Ingresos</th>
                        <th>ID Estancia</th>
                        <th>Habitaciones</th>
                        <th>Huéspedes</th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {(reportType === 'guest-history' ? reportData : 
                    (Array.isArray(reportData) ? reportData : reportData.dailyRevenue)).map((item, index) => (
                    <tr key={index}>
                      {reportType === 'guest-history' ? (
                        <>
                          <td>{item.IDHuesped}</td>
                          <td>{item.tipoDocumento}</td>
                          <td>{item.nombres} {item.apellidos}</td>
                          <td>{item.procedencia}</td>
                          <td>{item.telefono || 'N/A'}</td>
                          <td>{item.totalStays}</td>
                          <td>{item.totalNights}</td>
                          <td>${item.totalSpent?.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                          <td>{formatDateSafely(item.firstStay)}</td>
                          <td>{formatDateSafely(item.lastStay)}</td>
                        </>
                      ) : (
                        <>
                          <td>{formatDateSafely(item.paymentDate)}</td>
                          <td>{item.transactions}</td>
                          <td>${item.dailyRevenue?.toLocaleString('es-ES', {minimumFractionDigits: 2, maximumFractionDigits: 2})}</td>
                          <td>{item.IDEstancia || 'N/A'}</td>
                          <td>{item.rooms || 'N/A'}</td>
                          <td>{item.guests || 'N/A'}</td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;