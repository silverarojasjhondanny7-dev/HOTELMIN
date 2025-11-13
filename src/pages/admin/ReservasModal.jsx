// pages/admin/ReservasModal.js - Actualizado
import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTimes, 
  faSpinner, 
  faCalendarPlus,
  faExclamationCircle,
  faIdCard,
  faUser,
  faUserTag,
  faMapMarkerAlt,
  faPassport,
  faMoneyBillWave,
  faSearch,
  faCalendarAlt,
  faPhone,
  faEnvelope,
  faCalendarCheck,
  faCalendarTimes
} from '@fortawesome/free-solid-svg-icons';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import styles from '@/styles/checkIn.module.css';

export default function ReservationModal({ 
  isOpen, 
  onClose, 
  room, 
  onSubmit,
  initialDates
}) {
  const [formData, setFormData] = useState({
    tipoDocumento: 'DNI',
    IDHuesped: '',
    nombres: '',
    apellidos: '',
    procedencia: '',
    telefono: '',
    email: '',
    montoAdelanto: 0,
    observaciones: ''
  });
  
  const [selectedDates, setSelectedDates] = useState([null, null]);
  const [bookedDates, setBookedDates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [loadingDates, setLoadingDates] = useState(false);
  const [error, setError] = useState(null);
  const [searchError, setSearchError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [reservationInfo, setReservationInfo] = useState(null);
  const [duracionEstancia, setDuracionEstancia] = useState(1);
  const [montoTotal, setMontoTotal] = useState(room?.Precio || 0);

  // Obtener fechas ocupadas de la habitación
  useEffect(() => {
    if (room?.IDHabitacion) {
      fetchBookedDates();
    }
  }, [room]);

  const fetchBookedDates = async () => {
    try {
      setLoadingDates(true);
      const response = await fetch(`/api/room-booked-dates?roomId=${room.IDHabitacion}`);
      const data = await response.json();
      
      if (data.success) {
        setBookedDates(data.bookedDates);
      } else {
        console.error('Error al obtener fechas ocupadas:', data.message);
      }
    } catch (error) {
      console.error('Error fetching booked dates:', error);
    } finally {
      setLoadingDates(false);
    }
  };

  // Inicializar fechas si vienen del prop
  useEffect(() => {
    if (initialDates?.startDate && initialDates?.endDate) {
      setSelectedDates([
        new Date(initialDates.startDate),
        new Date(initialDates.endDate)
      ]);
    }
  }, [initialDates]);

  useEffect(() => {
    if (selectedDates[0] && selectedDates[1]) {
      calcularEstancia(selectedDates[0], selectedDates[1]);
    }
  }, [selectedDates]);

  function calcularEstancia(fechaEntrada, fechaSalida) {
    const entrada = new Date(fechaEntrada);
    const salida = new Date(fechaSalida);
    
    const dias = Math.ceil((salida - entrada) / (1000 * 3600 * 24));
    
    if (dias >= 0) {
      const diasAFacturar = Math.max(1, dias);
      setDuracionEstancia(diasAFacturar);
      setMontoTotal(diasAFacturar * room.Precio);
    } else {
      setDuracionEstancia(1);
      setMontoTotal(room.Precio);
    }
  }

  // Función para verificar si una fecha está ocupada
  const isDateBooked = (date) => {
    return bookedDates.some(booking => {
      const checkIn = new Date(booking.fechEntrada);
      const checkOut = new Date(booking.fechSalida);
      
      // Normalizar fechas para comparación
      const checkDate = new Date(date);
      checkDate.setHours(0, 0, 0, 0);
      checkIn.setHours(0, 0, 0, 0);
      checkOut.setHours(0, 0, 0, 0);
      
      // Una fecha está ocupada si está entre la fecha de entrada (inclusive) 
      // y la fecha de salida (exclusive)
      return checkDate >= checkIn && checkDate < checkOut;
    });
  };

  // Función para verificar si un rango de fechas está disponible
  const isDateRangeAvailable = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    // Verificar cada día del rango
    for (let date = new Date(start); date < end; date.setDate(date.getDate() + 1)) {
      if (isDateBooked(date)) {
        return false;
      }
    }
    return true;
  };

  // Deshabilitar fechas ocupadas y fechas pasadas
  const tileDisabled = ({ date }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Deshabilitar fechas pasadas
    if (date < today) {
      return true;
    }
    
    // Deshabilitar fechas ocupadas
    if (isDateBooked(date)) {
      return true;
    }
    
    return false;
  };

  // Clase CSS para fechas ocupadas
  const tileClassName = ({ date }) => {
    if (isDateBooked(date)) {
      return styles.bookedDate;
    }
    return null;
  };

  // Manejar cambio de fechas en el calendario
  const handleDateChange = (dates) => {
    if (Array.isArray(dates)) {
      const [startDate, endDate] = dates;
      
      // Si tenemos ambas fechas, verificar que el rango esté disponible
      if (startDate && endDate && !isDateRangeAvailable(startDate, endDate)) {
        setError('El rango de fechas seleccionado incluye días ocupados');
        return;
      }
      
      setSelectedDates(dates);
      setError(null);
    } else {
      setSelectedDates([dates, null]);
      setError(null);
    }
    
    // Limpiar errores de validación relacionados con fechas
    if (validationErrors.fechaEntrada || validationErrors.fechaSalida) {
      setValidationErrors(prev => ({
        ...prev,
        fechaEntrada: null,
        fechaSalida: null
      }));
    }
  };

  if (!isOpen) return null;

  const validateForm = () => {
    const errors = {};
    
    if (!formData.IDHuesped) {
      errors.IDHuesped = 'El número de documento es obligatorio';
    } else if (formData.tipoDocumento === 'DNI' && (formData.IDHuesped.length !== 8 || !/^\d+$/.test(formData.IDHuesped))) {
      errors.IDHuesped = 'El DNI debe tener 8 dígitos numéricos';
    }
    
    if (!formData.nombres) {
      errors.nombres = 'Los nombres son obligatorios';
    }
    
    if (!formData.apellidos) {
      errors.apellidos = 'Los apellidos son obligatorios';
    }
    
    if (!formData.procedencia) {
      errors.procedencia = 'La procedencia es obligatoria';
    }
    
    if (!formData.telefono) {
      errors.telefono = 'El teléfono es obligatorio';
    }
    
    if (!selectedDates[0] || !selectedDates[1]) {
      errors.fechas = 'Debe seleccionar fechas de entrada y salida';
    } else if (!isDateRangeAvailable(selectedDates[0], selectedDates[1])) {
      errors.fechas = 'El rango de fechas seleccionado incluye días ocupados';
    }
    
    if (formData.montoAdelanto < 0 || formData.montoAdelanto > montoTotal) {
      errors.montoAdelanto = 'El monto de adelanto no es válido';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }

    if (name === 'IDHuesped') {
      setSearchError(null);
    }
  };

  const searchByDNI = async () => {
    if (!formData.IDHuesped) {
      setSearchError('Ingrese un número de DNI');
      return;
    }
    
    if (formData.tipoDocumento !== 'DNI') {
      setSearchError('Esta función solo está disponible para DNI');
      return;
    }
    
    if (formData.IDHuesped.length !== 8 || !/^\d+$/.test(formData.IDHuesped)) {
      setSearchError('El DNI debe tener 8 dígitos numéricos');
      return;
    }
    
    try {
      setSearching(true);
      setSearchError(null);
      
      const response = await fetch('/api/searchDNI', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ dni: formData.IDHuesped })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al buscar datos del DNI');
      }
      
      const data = await response.json();
      
      if (data.success && data.data) {
        setFormData(prev => ({
          ...prev,
          nombres: data.data.nombres || '',
          apellidos: `${data.data.apellido_paterno || ''} ${data.data.apellido_materno || ''}`.trim()
        }));
      } else {
        setSearchError(data.message || 'No se encontraron datos para este DNI');
      }
    } catch (err) {
      console.error('Error searching DNI:', err);
      setSearchError(err.message || 'Error al buscar datos del DNI');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const reservationData = {
        ...formData,
        fechaEntrada: selectedDates[0].toISOString().split('T')[0],
        fechaSalida: selectedDates[1].toISOString().split('T')[0],
        roomId: room.IDHabitacion,
        duracionEstancia,
        montoTotal,
        tipoEstancia: 'Reserva'
      };
      
      const result = await onSubmit(reservationData);
      
      if (result && result.reserva) {
        setReservationInfo(result.reserva);
        setRegistrationSuccess(true);
      }
    } catch (err) {
      console.error('Error creating reservation:', err);
      setError(err.message || 'Error al crear la reserva');
    } finally {
      setLoading(false);
    }
  };

  if (registrationSuccess && reservationInfo) {
    return (
      <div className={styles.modalOverlay}>
        <div className={styles.modal}>
          <div className={styles.modalHeader}>
            <h2>Reserva Confirmada</h2>
            <button className={styles.closeButton} onClick={onClose}>
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
          
          <div className={styles.modalBody}>
            <div className={styles.successMessage}>
              <p className={styles.successIcon}>✅</p>
              <p><strong>Reserva registrada correctamente</strong></p>
              
              <div className={styles.reservationInfo}>
                <h3>Detalles de la Reserva</h3>
                <p><strong>Código de Reserva:</strong> {reservationInfo.IDEstancia}</p>
                <p><strong>Habitación:</strong> {room.NumeroHabitacion}</p>
                <p><strong>Huésped:</strong> {formData.nombres} {formData.apellidos}</p>
                <p><strong>Documento:</strong> {formData.tipoDocumento} {formData.IDHuesped}</p>
                <p><strong>Entrada:</strong> {selectedDates[0]?.toLocaleDateString()}</p>
                <p><strong>Salida:</strong> {selectedDates[1]?.toLocaleDateString()}</p>
                <p><strong>Duración:</strong> {duracionEstancia} {duracionEstancia === 1 ? 'noche' : 'noches'}</p>
                <p><strong>Total a pagar:</strong> S/. {montoTotal}</p>
                <p><strong>Adelanto:</strong> S/. {formData.montoAdelanto}</p>
                <p><strong>Saldo pendiente:</strong> S/. {montoTotal - formData.montoAdelanto}</p>
                {formData.observaciones && <p><strong>Observaciones:</strong> {formData.observaciones}</p>}
              </div>
            </div>
            
            <div className={styles.formActions}>
              <button type="button" className={styles.submitButton} onClick={onClose}>
                <FontAwesomeIcon icon={faTimes} /> Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>Nueva Reserva</h2>
          <button className={styles.closeButton} onClick={onClose} disabled={loading}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
        
        <div className={styles.modalBody}>
          <div className={styles.roomInfo}>
            <p><strong>Habitación:</strong> {room.NumeroHabitacion}</p>
            <p><strong>Tipo:</strong> {room.NombreTipo}</p>
            <p><strong>Precio por noche:</strong> S/. {room.Precio}</p>
          </div>
          
          {error && (
            <div className={styles.errorMessage}>
              <FontAwesomeIcon icon={faExclamationCircle} /> {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className={styles.form}>
            <h3 className={styles.sectionTitle}>Seleccionar Fechas</h3>
            
            <div className={styles.calendarSection}>
              {loadingDates ? (
                <div className={styles.loading}>
                  <FontAwesomeIcon icon={faSpinner} spin />
                  <span>Cargando fechas disponibles...</span>
                </div>
              ) : (
                <div className={styles.calendarContainer}>
                  <Calendar
                    onChange={handleDateChange}
                    value={selectedDates}
                    selectRange={true}
                    tileDisabled={tileDisabled}
                    tileClassName={tileClassName}
                    minDate={new Date()}
                    locale="es"
                  />
                  <div className={styles.calendarLegend}>
                    <div className={styles.legendItem}>
                      <div className={styles.availableColor}></div>
                      <span>Disponible</span>
                    </div>
                    <div className={styles.legendItem}>
                      <div className={styles.bookedColor}></div>
                      <span>Ocupado/Reservado</span>
                    </div>
                    {selectedDates[0] && selectedDates[1] && (
                      <div className={styles.legendItem}>
                        <div className={styles.selectedColor}></div>
                        <span>Seleccionado</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {validationErrors.fechas && (
                <div className={styles.errorText}>
                  <FontAwesomeIcon icon={faExclamationCircle} /> {validationErrors.fechas}
                </div>
              )}
              
              {selectedDates[0] && selectedDates[1] && (
                <div className={styles.selectedDatesInfo}>
                  <div className={styles.dateInfo}>
                    <FontAwesomeIcon icon={faCalendarCheck} />
                    <span>Entrada: {selectedDates[0].toLocaleDateString()}</span>
                  </div>
                  <div className={styles.dateInfo}>
                    <FontAwesomeIcon icon={faCalendarTimes} />
                    <span>Salida: {selectedDates[1].toLocaleDateString()}</span>
                  </div>
                  <div className={styles.dateInfo}>
                    <FontAwesomeIcon icon={faCalendarAlt} />
                    <span>Duración: {duracionEstancia} {duracionEstancia === 1 ? 'noche' : 'noches'}</span>
                  </div>
                  <div className={styles.dateInfo}>
                    <FontAwesomeIcon icon={faMoneyBillWave} />
                    <span>Total: S/. {montoTotal}</span>
                  </div>
                </div>
              )}
            </div>
            
            <h3 className={styles.sectionTitle}>Datos del Huésped</h3>
            
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>
                  <FontAwesomeIcon icon={faPassport} /> Tipo de Documento:
                </label>
                <FontAwesomeIcon icon={faPassport} className={styles.inputIcon} />
                <select
                  name="tipoDocumento"
                  value={formData.tipoDocumento}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="DNI">DNI</option>
                  <option value="CE">Carnet de Extranjería</option>
                  <option value="Pasaporte">Pasaporte</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
              
              <div className={`${styles.formGroup} ${validationErrors.IDHuesped ? styles.hasError : ''}`}>
                <label>
                  <FontAwesomeIcon icon={faIdCard} /> Número de Documento:
                </label>
                <div className={styles.documentInputWrapper}>
                  <FontAwesomeIcon icon={faIdCard} className={styles.inputIcon} />
                  <input
                    type="text"
                    name="IDHuesped"
                    value={formData.IDHuesped}
                    onChange={handleChange}
                    maxLength={13}
                    disabled={loading || searching}
                  />
                  <button 
                    type="button" 
                    className={styles.searchButton}
                    onClick={searchByDNI}
                    disabled={loading || searching || formData.tipoDocumento !== 'DNI'}
                  >
                    {searching ? (
                      <FontAwesomeIcon icon={faSpinner} spin />
                    ) : (
                      <FontAwesomeIcon icon={faSearch} />
                    )}
                  </button>
                </div>
                {validationErrors.IDHuesped && <span className={styles.errorText}>{validationErrors.IDHuesped}</span>}
                {searchError && <span className={styles.errorText}>{searchError}</span>}
              </div>
            </div>
            
            <div className={styles.formRow}>
              <div className={`${styles.formGroup} ${validationErrors.nombres ? styles.hasError : ''}`}>
                <label>
                  <FontAwesomeIcon icon={faUser} /> Nombres:
                </label>
                <FontAwesomeIcon icon={faUser} className={styles.inputIcon} />
                <input
                  type="text"
                  name="nombres"
                  value={formData.nombres}
                  onChange={handleChange}
                  disabled={loading}
                />
                {validationErrors.nombres && <span className={styles.errorText}>{validationErrors.nombres}</span>}
              </div>
              
              <div className={`${styles.formGroup} ${validationErrors.apellidos ? styles.hasError : ''}`}>
                <label>
                  <FontAwesomeIcon icon={faUserTag} /> Apellidos:
                </label>
                <FontAwesomeIcon icon={faUserTag} className={styles.inputIcon} />
                <input
                  type="text"
                  name="apellidos"
                  value={formData.apellidos}
                  onChange={handleChange}
                  disabled={loading}
                />
                {validationErrors.apellidos && <span className={styles.errorText}>{validationErrors.apellidos}</span>}
              </div>
            </div>
            
            <div className={styles.formRow}>
              <div className={`${styles.formGroup} ${validationErrors.procedencia ? styles.hasError : ''}`}>
                <label>
                  <FontAwesomeIcon icon={faMapMarkerAlt} /> Procedencia:
                </label>
                <FontAwesomeIcon icon={faMapMarkerAlt} className={styles.inputIcon} />
                <input
                  type="text"
                  name="procedencia"
                  placeholder="Ciudad, Departamento o País"
                  value={formData.procedencia}
                  onChange={handleChange}
                  disabled={loading}
                />
                {validationErrors.procedencia && <span className={styles.errorText}>{validationErrors.procedencia}</span>}
              </div>
              
              <div className={`${styles.formGroup} ${validationErrors.telefono ? styles.hasError : ''}`}>
                <label>
                  <FontAwesomeIcon icon={faPhone} /> Teléfono:
                </label>
                <FontAwesomeIcon icon={faPhone} className={styles.inputIcon} />
                <input
                  type="tel"
                  name="telefono"
                  value={formData.telefono}
                  onChange={handleChange}
                  disabled={loading}
                />
                {validationErrors.telefono && <span className={styles.errorText}>{validationErrors.telefono}</span>}
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label>
                <FontAwesomeIcon icon={faEnvelope} /> Email (opcional):
              </label>
              <FontAwesomeIcon icon={faEnvelope} className={styles.inputIcon} />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            
            <div className={`${styles.formGroup} ${validationErrors.montoAdelanto ? styles.hasError : ''}`}>
              <label>
                <FontAwesomeIcon icon={faMoneyBillWave} /> Adelanto (opcional):
              </label>
              <FontAwesomeIcon icon={faMoneyBillWave} className={styles.inputIcon} />
              <input
                type="number"
                name="montoAdelanto"
                value={formData.montoAdelanto}
                onChange={handleChange}
                min="0"
                max={montoTotal}
                step="0.01"
                disabled={loading}
              />
              {validationErrors.montoAdelanto && <span className={styles.errorText}>{validationErrors.montoAdelanto}</span>}
            </div>
            
            <div className={styles.formGroup}>
              <label>
                <FontAwesomeIcon icon={faCalendarTimes} /> Observaciones (opcional):
              </label>
              <textarea
                name="observaciones"
                value={formData.observaciones}
                onChange={handleChange}
                disabled={loading}
                rows="3"
              />
            </div>
            
            <div className={styles.formActions}>
              <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
                <FontAwesomeIcon icon={faTimes} /> Cancelar
              </button>
              <button type="submit" className={styles.submitButton} disabled={loading || !selectedDates[0] || !selectedDates[1] || loadingDates}>
                {loading ? (
                  <>
                    <FontAwesomeIcon icon={faSpinner} spin /> Procesando...
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faCalendarPlus} /> Confirmar Reserva
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}