// pages/admin/VerReservas.js - PÁGINA COMPLETA
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCheckCircle,
  faExclamationCircle,
  faCalendarAlt,
  faEye,
  faEdit,
  faClock,
  faMoneyBillWave,
  faUser,
  faPhone,
  faEnvelope,
  faBed,
  faInfoCircle,
  faTimes,
  faMapMarkerAlt,
  faSearch
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import styles from '@/styles/VerReservas.module.css';

export default function ReservasPage() {
  // Estados existentes
  const [reservas, setReservas] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedReserva, setSelectedReserva] = useState(null);
  
  // Nuevos estados para check-in
  const [searchDNI, setSearchDNI] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [showCheckInModal, setShowCheckInModal] = useState(false);
  const [checkInReserva, setCheckInReserva] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [processingCheckIn, setProcessingCheckIn] = useState(false);
  
  const { user } = useAuth();

  // Obtener reservas
  const fetchReservas = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/reservas');
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Error al obtener reservas');
      }
      
      setReservas(data.reservas || []);
    } catch (err) {
      console.error('Error fetching reservas:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Obtener estadísticas
  const fetchStatistics = async () => {
    try {
      const response = await fetch('/api/reservas?statistics=true');
      
      if (!response.ok) {
        throw new Error(`Error HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        setStatistics(data.statistics);
      }
    } catch (err) {
      console.error('Error fetching statistics:', err);
    }
  };

  // Función para buscar reservas por DNI
  const buscarReservasPorDNI = async () => {
    if (!searchDNI.trim()) {
      alert('Por favor, ingrese un DNI');
      return;
    }
    
    try {
      setSearching(true);
      setError(null);
      
      const response = await fetch(`/api/reservas?dni=${searchDNI}`);
      const data = await response.json();
      
      if (data.success) {
        setSearchResults(data.reservas);
        if (data.reservas.length === 0) {
          alert('No se encontraron reservas para hoy con ese DNI');
        }
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Error al buscar reservas');
      console.error(err);
    } finally {
      setSearching(false);
    }
  };

  // Función para iniciar check-in
  const iniciarCheckIn = (reserva) => {
    setCheckInReserva(reserva);
    setPaymentAmount(reserva.saldoPendiente || 0);
    setShowCheckInModal(true);
  };

  // Función para confirmar check-in
  const confirmarCheckIn = async () => {
    if (!checkInReserva) return;
    
    // Validar que el pago cubra el saldo pendiente
    if (paymentAmount < checkInReserva.saldoPendiente) {
      alert('El monto del pago debe cubrir el saldo pendiente');
      return;
    }
    
    try {
      setProcessingCheckIn(true);
      
      const response = await fetch('/api/reservas', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'checkin',
          idEstancia: checkInReserva.IDEstancia,
          montoPago: paymentAmount
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert('Check-in realizado exitosamente');
        setShowCheckInModal(false);
        setCheckInReserva(null);
        setPaymentAmount(0);
        
        // Actualizar las listas
        fetchReservas();
        setSearchResults([]);
        setSearchDNI('');
      } else {
        alert(data.message || 'Error al realizar check-in');
      }
    } catch (err) {
      alert('Error al procesar check-in');
      console.error(err);
    } finally {
      setProcessingCheckIn(false);
    }
  };

  // Función para limpiar búsqueda
  const limpiarBusqueda = () => {
    setSearchDNI('');
    setSearchResults([]);
    setError(null);
  };

  // Manejar tecla Enter en el buscador
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      buscarReservasPorDNI();
    }
  };

  useEffect(() => {
    if (user) {
      fetchReservas();
      fetchStatistics();
    }
  }, [user]);

  // Formatear fecha
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    }).format(date);
  };

  // Formatear fecha y hora
  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Formatear moneda
  const formatCurrency = (amount) => {
    if (!amount || amount === 0) return 'S/ 0.00';
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(amount);
  };

  // Obtener clase CSS para el estado
  const getStatusClass = (status) => {
    switch (status) {
      case 'Reservada': return styles.statusReserved;
      case 'Activa': return styles.statusActive;
      case 'Finalizada': return styles.statusFinished;
      case 'Cancelada': return styles.statusCancelled;
      default: return '';
    }
  };

  // Ver detalles de reserva
  const handleViewDetails = (reserva) => {
    setSelectedReserva(reserva);
    setShowModal(true);
  };

  // Cerrar modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedReserva(null);
  };

  // Renderizar modal de detalles
  const renderDetailsModal = () => {
    if (!showModal || !selectedReserva) return null;

    return (
      <div className={styles.modalOverlay} onClick={closeModal}>
        <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <div className={styles.modalHeader}>
            <h2>
              <FontAwesomeIcon icon={faCalendarAlt} />
              Detalles de Reserva #{selectedReserva.IDEstancia}
            </h2>
            <button className={styles.closeButton} onClick={closeModal}>
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className={styles.modalBody}>
            <div className={styles.detailsSection}>
              <h3>
                <FontAwesomeIcon icon={faUser} />
                Información del Huésped
              </h3>
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <strong>Nombre:</strong>
                  <span>{selectedReserva.nombres} {selectedReserva.apellidos}</span>
                </div>
                <div className={styles.detailItem}>
                  <strong>Documento:</strong>
                  <span>{selectedReserva.IDHuesped}</span>
                </div>
                <div className={styles.detailItem}>
                  <strong>Procedencia:</strong>
                  <span>
                    <FontAwesomeIcon icon={faMapMarkerAlt} />
                    {selectedReserva.procedencia}
                  </span>
                </div>
                {selectedReserva.telefono && (
                  <div className={styles.detailItem}>
                    <strong>Teléfono:</strong>
                    <span>
                      <FontAwesomeIcon icon={faPhone} />
                      {selectedReserva.telefono}
                    </span>
                  </div>
                )}
                {selectedReserva.email && (
                  <div className={styles.detailItem}>
                    <strong>Email:</strong>
                    <span>
                      <FontAwesomeIcon icon={faEnvelope} />
                      {selectedReserva.email}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className={styles.detailsSection}>
              <h3>
                <FontAwesomeIcon icon={faCalendarAlt} />
                Información de la Reserva
              </h3>
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <strong>Estado:</strong>
                  <span className={`${styles.statusBadge} ${getStatusClass(selectedReserva.estado)}`}>
                    {selectedReserva.estado}
                  </span>
                </div>
                <div className={styles.detailItem}>
                  <strong>Fecha de Reserva:</strong>
                  <span>{formatDateTime(selectedReserva.fechaReserva)}</span>
                </div>
                <div className={styles.detailItem}>
                  <strong>Fecha de Entrada:</strong>
                  <span>{formatDateTime(selectedReserva.fechEntrada)}</span>
                </div>
                <div className={styles.detailItem}>
                  <strong>Fecha de Salida:</strong>
                  <span>{formatDateTime(selectedReserva.fechSalida)}</span>
                </div>
                {selectedReserva.habitaciones && (
                  <div className={styles.detailItem}>
                    <strong>Habitaciones:</strong>
                    <span>
                      <FontAwesomeIcon icon={faBed} />
                      {selectedReserva.habitaciones}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className={styles.detailsSection}>
              <h3>
                <FontAwesomeIcon icon={faMoneyBillWave} />
                Información de Pagos
              </h3>
              <div className={styles.detailsGrid}>
                <div className={styles.detailItem}>
                  <strong>Monto Total:</strong>
                  <span>{formatCurrency(selectedReserva.montoTotal)}</span>
                </div>
                <div className={styles.detailItem}>
                  <strong>Adelanto:</strong>
                  <span>{formatCurrency(selectedReserva.montoAdelanto)}</span>
                </div>
                <div className={styles.detailItem}>
                  <strong>Total Pagado:</strong>
                  <span>{formatCurrency(selectedReserva.totalPagado)}</span>
                </div>
                <div className={styles.detailItem}>
                  <strong>Saldo Pendiente:</strong>
                  <span>{formatCurrency(selectedReserva.montoTotal - selectedReserva.totalPagado)}</span>
                </div>
              </div>
            </div>

            {selectedReserva.observaciones && (
              <div className={styles.detailsSection}>
                <h3>
                  <FontAwesomeIcon icon={faInfoCircle} />
                  Observaciones
                </h3>
                <p>{selectedReserva.observaciones}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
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
        <div className={styles.header}>
          <h1 className={styles.title}>Gestión de Reservas</h1>
        </div>
        
        {error && (
          <div className={styles.errorMessage}>
            <FontAwesomeIcon icon={faExclamationCircle} /> {error}
          </div>
        )}

        {/* Buscador para Check-in */}
        <div className={styles.searchContainer}>
          <h2>
            <FontAwesomeIcon icon={faSearch} />
            Check-in de Reservas
          </h2>
          <div className={styles.searchBox}>
            <input
              type="text"
              placeholder="Ingrese DNI del huésped"
              value={searchDNI}
              onChange={(e) => setSearchDNI(e.target.value)}
              onKeyPress={handleKeyPress}
              className={styles.searchInput}
            />
            <button
              onClick={buscarReservasPorDNI}
              disabled={searching}
              className={styles.searchButton}
            >
              {searching ? (
                <FontAwesomeIcon icon={faSpinner} spin />
              ) : (
                <>
                  <FontAwesomeIcon icon={faSearch} />
                  Buscar
                </>
              )}
            </button>
            {searchResults.length > 0 && (
              <button
                onClick={limpiarBusqueda}
                className={styles.clearButton}
              >
                <FontAwesomeIcon icon={faTimes} />
                Limpiar
              </button>
            )}
          </div>
        </div>

        {/* Resultados de búsqueda */}
        {searchResults.length > 0 && (
          <div className={styles.searchResults}>
            <h3>
              <FontAwesomeIcon icon={faCalendarAlt} />
              Reservas encontradas para hoy:
            </h3>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Huésped</th>
                    <th>Habitaciones</th>
                    <th>Horario</th>
                    <th>Monto Total</th>
                    <th>Saldo Pendiente</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {searchResults.map((reserva) => (
                    <tr key={reserva.IDEstancia}>
                      <td className={styles.guestInfo}>
                        <div>{reserva.nombres} {reserva.apellidos}</div>
                        <div className={styles.guestDoc}>{reserva.IDHuesped}</div>
                      </td>
                      <td>
                        <FontAwesomeIcon icon={faBed} />
                        {reserva.habitaciones}
                      </td>
                      <td>{formatDateTime(reserva.fechEntrada)}</td>
                      <td>{formatCurrency(reserva.montoTotal)}</td>
                      <td className={reserva.saldoPendiente > 0 ? styles.pendingAmount : styles.paidAmount}>
                        {formatCurrency(reserva.saldoPendiente)}
                      </td>
                      <td>
                        <button
                          onClick={() => iniciarCheckIn(reserva)}
                          className={styles.checkInButton}
                        >
                          <FontAwesomeIcon icon={faCheckCircle} />
                          Check-in
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Estadísticas */}
        {statistics && (
          <div className={styles.statsContainer}>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{statistics.totalReservas}</div>
              <div className={styles.statLabel}>
                <FontAwesomeIcon icon={faCalendarAlt} /> Total Reservas
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{statistics.reservasActivas}</div>
              <div className={styles.statLabel}>
                <FontAwesomeIcon icon={faClock} /> Reservadas
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{statistics.reservasEnCurso}</div>
              <div className={styles.statLabel}>
                <FontAwesomeIcon icon={faCheckCircle} /> En Curso
              </div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statNumber}>{formatCurrency(statistics.montoTotalReservas)}</div>
              <div className={styles.statLabel}>
                <FontAwesomeIcon icon={faMoneyBillWave} /> Monto Total
              </div>
            </div>
          </div>
        )}
        
        {/* Tabla de todas las reservas */}
        {loading ? (
          <div className={styles.loadingSpinner}>
            <FontAwesomeIcon icon={faSpinner} spin />
            <span>Cargando reservas...</span>
          </div>
        ) : reservas && reservas.length > 0 ? (
          <div className={styles.allReservasSection}>
            <h2>
              <FontAwesomeIcon icon={faCalendarAlt} />
              Todas las Reservas
            </h2>
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Huésped</th>
                    <th>Contacto</th>
                    <th>Fechas</th>
                    <th>Habitaciones</th>
                    <th>Estado</th>
                    <th>Monto</th>
                    <th>Pagado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {reservas.map((reserva) => (
                    <tr key={reserva.IDEstancia}>
                      <td className={styles.guestInfo}>
                        <div>{reserva.nombres} {reserva.apellidos}</div>
                        <div className={styles.guestDoc}>{reserva.IDHuesped}</div>
                      </td>
                      <td className={styles.contactInfo}>
                        {reserva.telefono && (
                          <div>
                            <FontAwesomeIcon icon={faPhone} /> {reserva.telefono}
                          </div>
                        )}
                        {reserva.email && (
                          <div>
                            <FontAwesomeIcon icon={faEnvelope} /> {reserva.email}
                          </div>
                        )}
                      </td>
                      <td className={styles.dateInfo}>
                        <div>Entrada: {formatDate(reserva.fechEntrada)}</div>
                        <div>Salida: {formatDate(reserva.fechSalida)}</div>
                      </td>
                      <td>{reserva.habitaciones || 'N/A'}</td>
                      <td>
                        <span className={`${styles.status} ${getStatusClass(reserva.estado)}`}>
                          {reserva.estado}
                        </span>
                      </td>
                      <td>{formatCurrency(reserva.montoTotal)}</td>
                      <td>{formatCurrency(reserva.totalPagado)}</td>
                      <td>
                        <div className={styles.actionButtons}>
                          <button
                            onClick={() => handleViewDetails(reserva)}
                            className={`${styles.actionButton} ${styles.viewButton}`}
                            title="Ver detalles"
                          >
                            <FontAwesomeIcon icon={faEye} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className={styles.noDataMessage}>
            <FontAwesomeIcon icon={faCalendarAlt} />
            <div>No hay reservas registradas</div>
          </div>
        )}
      </div>

      {/* Modal de detalles */}
      {renderDetailsModal()}

      {/* Modal de Check-in */}
      {showCheckInModal && checkInReserva && (
        <div className={styles.modalOverlay} onClick={() => setShowCheckInModal(false)}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2>
                <FontAwesomeIcon icon={faCheckCircle} />
                Check-in - {checkInReserva.nombres} {checkInReserva.apellidos}
              </h2>
              <button
                className={styles.closeButton}
                onClick={() => setShowCheckInModal(false)}
              >
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <div className={styles.modalBody}>
              <div className={styles.checkInInfo}>
                <div>
                  <strong>Habitaciones:</strong> 
                  <FontAwesomeIcon icon={faBed} style={{ marginLeft: '8px' }} />
                  {checkInReserva.habitaciones}
                </div>
                <div>
                  <strong>Fecha de entrada:</strong> {formatDateTime(checkInReserva.fechEntrada)}
                </div>
                <div>
                  <strong>Monto Total:</strong> {formatCurrency(checkInReserva.montoTotal)}
                </div>
                <div>
                  <strong>Ya Pagado:</strong> {formatCurrency(checkInReserva.totalPagado)}
                </div>
                <div className={checkInReserva.saldoPendiente > 0 ? 'text-danger' : 'text-success'}>
                  <strong>Saldo Pendiente:</strong> {formatCurrency(checkInReserva.saldoPendiente)}
                </div>
              </div>

              {checkInReserva.saldoPendiente > 0 && (
                <div className={styles.paymentSection}>
                  <h3>
                    <FontAwesomeIcon icon={faMoneyBillWave} />
                    Completar Pago
                  </h3>
                  <div className={styles.paymentInput}>
                    <label>Monto a pagar:</label>
                    <input
                      type="number"
                      step="0.01"
                      min={checkInReserva.saldoPendiente}
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(parseFloat(e.target.value) || 0)}
                      className={styles.paymentInputField}
                    />
                  </div>
                  <div className={styles.paymentNote}>
                    <small>
                      <FontAwesomeIcon icon={faInfoCircle} />
                      Debe pagar mínimo: {formatCurrency(checkInReserva.saldoPendiente)}
                    </small>
                  </div>
                </div>
              )}

              <div className={styles.modalActions}>
                <button
                  onClick={confirmarCheckIn}
                  disabled={processingCheckIn || (checkInReserva.saldoPendiente > 0 && paymentAmount < checkInReserva.saldoPendiente)}
                  className={styles.confirmButton}
                >
                  {processingCheckIn ? (
                    <>
                      <FontAwesomeIcon icon={faSpinner} spin />
                      Procesando...
                    </>
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faCheckCircle} />
                      Confirmar Check-in
                    </>
                  )}
                </button>
                <button
                  onClick={() => setShowCheckInModal(false)}
                  className={styles.cancelButton}
                >
                  <FontAwesomeIcon icon={faTimes} />
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}