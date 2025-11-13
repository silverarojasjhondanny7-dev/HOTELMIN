import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCheckCircle,
  faExclamationCircle,
  faUsers,
  faEye,
  faEdit,
  faIdCard,
  faCalendarAlt,
  faChartBar,
  faPhone,
  faEnvelope,
  faTimes,
  faMapMarkerAlt,
  faBed,
  faClock,
  faMoneyBillWave,
  faInfoCircle,
  faCreditCard,
  faCalendarCheck,
  faHotel,
  faReceipt,
  faExclamationTriangle,
  faCalendarPlus
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import styles from '@/styles/guestsD.module.css';

export default function GuestsManagementPage() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState(null);
  const [guestDetails, setGuestDetails] = useState(null);
  const [guestStatistics, setGuestStatistics] = useState(null);
  const [guestPayments, setGuestPayments] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  // Obtener todos los huéspedes
  const fetchGuests = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/Guest');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Error HTTP: ${response.status}`
        );
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Respuesta no exitosa del servidor');
      }
      
      setGuests(data.guests || []);
    } catch (err) {
      console.error('Error fetching guests:', err);
      setError(err.message || 'Error al obtener los huéspedes');
    } finally {
      setLoading(false);
    }
  };

  // Obtener detalles completos del huésped
  const fetchGuestDetails = async (guestId) => {
    try {
      setLoadingDetails(true);
      
      // Obtener información básica del huésped
      const guestResponse = await fetch(`/api/Guest?id=${guestId}`);
      if (!guestResponse.ok) {
        throw new Error('Error al obtener información del huésped');
      }
      const guestData = await guestResponse.json();
      
      // Obtener estancias del huésped
      const staysResponse = await fetch(`/api/Guest?id=${guestId}&stays=true`);
      if (!staysResponse.ok) {
        throw new Error('Error al obtener estancias del huésped');
      }
      const staysData = await staysResponse.json();
      
      // Obtener estadísticas del huésped
      const statsResponse = await fetch(`/api/Guest?id=${guestId}&statistics=true`);
      if (!statsResponse.ok) {
        throw new Error('Error al obtener estadísticas del huésped');
      }
      const statsData = await statsResponse.json();
      
      // Obtener pagos del huésped
      const paymentsResponse = await fetch(`/api/Guest?id=${guestId}&payments=true`);
      if (!paymentsResponse.ok) {
        throw new Error('Error al obtener pagos del huésped');
      }
      const paymentsData = await paymentsResponse.json();
      
      setGuestDetails({
        ...guestData.guest,
        stays: staysData.stays || []
      });
      setGuestStatistics(statsData.statistics || {});
      setGuestPayments(paymentsData.payments || []);
      
    } catch (err) {
      console.error('Error fetching guest details:', err);
      setError(err.message || 'Error al obtener detalles del huésped');
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchGuests();
    }
  }, [user]);

  // Mostrar notificación
  const showNotification = (message, type = 'success') => {
    if (type === 'success') {
      setSuccessMessage(message);
      setError(null);
    } else {
      setError(message);
      setSuccessMessage('');
    }
    setTimeout(() => {
      setSuccessMessage('');
      setError(null);
    }, 3000);
  };

  // Manejar ver detalles del huésped
  const handleViewDetails = async (guestId) => {
    const guest = guests.find(g => g.IDHuesped === guestId);
    setSelectedGuest(guest);
    setShowModal(true);
    await fetchGuestDetails(guestId);
  };

  // Cerrar modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedGuest(null);
    setGuestDetails(null);
    setGuestStatistics(null);
    setGuestPayments(null);
  };

  // Manejar editar huésped
  const handleEditGuest = (guestId) => {
    router.push(`/admin/EditGuest?id=${guestId}`);
  };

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
      case 'Activa': return styles.statusActive;
      case 'Finalizada': return styles.statusFinished;
      case 'Reservada': return styles.statusReserved;
      case 'Cancelada': return styles.statusCancelled;
      default: return '';
    }
  };

  // Obtener icono para el tipo de estancia
  const getStayTypeIcon = (tipo) => {
    switch (tipo) {
      case 'Reserva': return faCalendarPlus;
      case 'Alquiler': return faHotel;
      default: return faCalendarAlt;
    }
  };

  // Calcular balance de reserva
  const calculateReserveBalance = (stay) => {
    if (stay.tipoEstancia !== 'Reserva') return null;
    
    const montoTotal = parseFloat(stay.montoTotal) || 0;
    const montoAdelanto = parseFloat(stay.montoAdelanto) || 0;
    const totalPagado = parseFloat(stay.totalPagado) || 0;
    
    return {
      montoTotal,
      montoAdelanto,
      totalPagado,
      saldoPendiente: montoTotal - totalPagado
    };
  };

  // Calcular estadísticas
  const totalGuests = guests.length;
  const guestsWithPhone = guests.filter(guest => guest.telefono).length;
  const guestsWithEmail = guests.filter(guest => guest.email).length;
  const totalStays = guests.reduce((sum, guest) => sum + (guest.totalEstancias || 0), 0);

  // Renderizar notificación
  const renderNotification = () => {
    if (successMessage) {
      return (
        <div className={styles.successMessage}>
          <FontAwesomeIcon icon={faCheckCircle} /> {successMessage}
        </div>
      );
    }
    
    if (error) {
      return (
        <div className={styles.errorMessage}>
          <FontAwesomeIcon icon={faExclamationCircle} /> {error}
        </div>
      );
    }
    
    return null;
  };

  // Renderizar estadísticas mejoradas del huésped
  const renderGuestStatistics = () => {
    if (!guestStatistics) return null;

    return (
      <div className={styles.detailsSection}>
        <h3>
          <FontAwesomeIcon icon={faChartBar} />
          Estadísticas del Huésped
        </h3>
        <div className={styles.statisticsGrid}>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{guestStatistics.totalEstancias}</div>
            <div className={styles.statLabel}>Total Estancias</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{guestStatistics.estanciasActivas}</div>
            <div className={styles.statLabel}>Estancias Activas</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{guestStatistics.reservasActivas}</div>
            <div className={styles.statLabel}>Reservas Activas</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{guestStatistics.estanciasFinalizadas}</div>
            <div className={styles.statLabel}>Estancias Finalizadas</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{formatCurrency(guestStatistics.montoTotalEstancias)}</div>
            <div className={styles.statLabel}>Monto Total en Estancias</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{formatCurrency(guestStatistics.totalPagado)}</div>
            <div className={styles.statLabel}>Total Pagado</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{formatDate(guestStatistics.primeraVisita)}</div>
            <div className={styles.statLabel}>Primera Visita</div>
          </div>
          <div className={styles.statItem}>
            <div className={styles.statValue}>{formatDate(guestStatistics.ultimaVisita)}</div>
            <div className={styles.statLabel}>Última Visita</div>
          </div>
        </div>
      </div>
    );
  };

  // Renderizar historial de pagos mejorado
  const renderPaymentsHistory = () => {
    if (!guestPayments || guestPayments.length === 0) return null;

    return (
      <div className={styles.detailsSection}>
        <h3>
          <FontAwesomeIcon icon={faCreditCard} />
          Historial de Pagos ({guestPayments.length})
        </h3>
        
        <div className={styles.paymentsContainer}>
          {guestPayments.map((payment) => (
            <div key={payment.IDPago} className={styles.paymentCard}>
              <div className={styles.paymentHeader}>
                <div className={styles.paymentId}>
                  <FontAwesomeIcon icon={faReceipt} />
                  Pago #{payment.IDPago}
                </div>
                <div className={styles.paymentAmount}>
                  {formatCurrency(payment.montoPago)}
                </div>
              </div>
              
              <div className={styles.paymentDetails}>
                <div className={styles.paymentInfo}>
                  <FontAwesomeIcon icon={faCalendarAlt} />
                  <strong>Fecha:</strong> {formatDateTime(payment.fechaPago)}
                </div>
                <div className={styles.paymentInfo}>
                  <FontAwesomeIcon icon={getStayTypeIcon(payment.tipoEstancia)} />
                  <strong>Estancia:</strong> #{payment.IDEstancia} ({payment.tipoEstancia})
                </div>
                <div className={styles.paymentInfo}>
                  <FontAwesomeIcon icon={faClock} />
                  <strong>Período:</strong> {formatDate(payment.fechEntrada)} - {formatDate(payment.fechSalida)}
                </div>
                {payment.habitaciones && (
                  <div className={styles.paymentInfo}>
                    <FontAwesomeIcon icon={faBed} />
                    <strong>Habitaciones:</strong> {payment.habitaciones}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Renderizar historial de estancias mejorado
  const renderStaysHistory = () => {
    if (!guestDetails?.stays || guestDetails.stays.length === 0) {
      return (
        <div className={styles.detailsSection}>
          <h3>
            <FontAwesomeIcon icon={faCalendarAlt} />
            Historial de Estancias (0)
          </h3>
          <div className={styles.noStays}>
            <FontAwesomeIcon icon={faCalendarAlt} />
            <span>No hay estancias registradas</span>
          </div>
        </div>
      );
    }

    // Separar reservas y alquileres
    const reservas = guestDetails.stays.filter(stay => stay.tipoEstancia === 'Reserva');
    const alquileres = guestDetails.stays.filter(stay => stay.tipoEstancia === 'Alquiler');

    return (
      <div className={styles.detailsSection}>
        <h3>
          <FontAwesomeIcon icon={faCalendarAlt} />
          Historial de Estancias ({guestDetails.stays.length})
        </h3>
        
        {/* Reservas */}
        {reservas.length > 0 && (
          <div className={styles.stayTypeSection}>
            <h4 className={styles.stayTypeTitle}>
              <FontAwesomeIcon icon={faCalendarPlus} />
              Reservas ({reservas.length})
            </h4>
            <div className={styles.staysContainer}>
              {reservas.map((stay) => {
                const balance = calculateReserveBalance(stay);
                return (
                  <div key={stay.IDEstancia} className={`${styles.stayCard} ${styles.reserveCard}`}>
                    <div className={styles.stayHeader}>
                      <div className={styles.stayId}>
                        <FontAwesomeIcon icon={faCalendarPlus} />
                        Reserva #{stay.IDEstancia}
                      </div>
                      <div className={`${styles.stayStatus} ${getStatusClass(stay.estado)}`}>
                        {stay.estado}
                      </div>
                    </div>
                    
                    <div className={styles.stayDetails}>
                      <div className={styles.stayRow}>
                        <div className={styles.stayInfo}>
                          <FontAwesomeIcon icon={faCalendarCheck} />
                          <strong>Reservado:</strong> {formatDateTime(stay.fechaReserva)}
                        </div>
                      </div>
                      
                      <div className={styles.stayRow}>
                        <div className={styles.stayInfo}>
                          <FontAwesomeIcon icon={faClock} />
                          <strong>Entrada:</strong> {formatDateTime(stay.fechEntrada)}
                        </div>
                        <div className={styles.stayInfo}>
                          <FontAwesomeIcon icon={faClock} />
                          <strong>Salida:</strong> {formatDateTime(stay.fechSalida)}
                        </div>
                      </div>
                      
                      {/* Información financiera de la reserva */}
                      <div className={styles.reserveFinancials}>
                        <div className={styles.stayRow}>
                          <div className={styles.stayInfo}>
                            <FontAwesomeIcon icon={faMoneyBillWave} />
                            <strong>Monto Total:</strong> {formatCurrency(balance.montoTotal)}
                          </div>
                          <div className={styles.stayInfo}>
                            <FontAwesomeIcon icon={faCreditCard} />
                            <strong>Adelanto:</strong> {formatCurrency(balance.montoAdelanto)}
                          </div>
                        </div>
                        <div className={styles.stayRow}>
                          <div className={styles.stayInfo}>
                            <FontAwesomeIcon icon={faReceipt} />
                            <strong>Pagado:</strong> {formatCurrency(balance.totalPagado)}
                          </div>
                          <div className={`${styles.stayInfo} ${balance.saldoPendiente > 0 ? styles.pendingBalance : styles.paidBalance}`}>
                            <FontAwesomeIcon icon={balance.saldoPendiente > 0 ? faExclamationTriangle : faCheckCircle} />
                            <strong>Saldo:</strong> {formatCurrency(balance.saldoPendiente)}
                          </div>
                        </div>
                      </div>
                      
                      {stay.habitaciones && (
                        <div className={styles.stayRow}>
                          <div className={styles.stayInfo}>
                            <FontAwesomeIcon icon={faBed} />
                            <strong>Habitaciones:</strong> {stay.habitaciones}
                          </div>
                        </div>
                      )}
                      
                      {stay.observaciones && (
                        <div className={styles.stayRow}>
                          <div className={styles.stayInfo}>
                            <FontAwesomeIcon icon={faInfoCircle} />
                            <strong>Observaciones:</strong> {stay.observaciones}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Alquileres */}
        {alquileres.length > 0 && (
          <div className={styles.stayTypeSection}>
            <h4 className={styles.stayTypeTitle}>
              <FontAwesomeIcon icon={faHotel} />
              Alquileres ({alquileres.length})
            </h4>
            <div className={styles.staysContainer}>
              {alquileres.map((stay) => (
                <div key={stay.IDEstancia} className={`${styles.stayCard} ${styles.rentalCard}`}>
                  <div className={styles.stayHeader}>
                    <div className={styles.stayId}>
                      <FontAwesomeIcon icon={faHotel} />
                      Alquiler #{stay.IDEstancia}
                    </div>
                    <div className={`${styles.stayStatus} ${getStatusClass(stay.estado)}`}>
                      {stay.estado}
                    </div>
                  </div>
                  
                  <div className={styles.stayDetails}>
                    <div className={styles.stayRow}>
                      <div className={styles.stayInfo}>
                        <FontAwesomeIcon icon={faClock} />
                        <strong>Entrada:</strong> {formatDateTime(stay.fechEntrada)}
                      </div>
                      <div className={styles.stayInfo}>
                        <FontAwesomeIcon icon={faClock} />
                        <strong>Salida:</strong> {formatDateTime(stay.fechSalida)}
                      </div>
                    </div>
                    
                    <div className={styles.stayRow}>
                      <div className={styles.stayInfo}>
                        <FontAwesomeIcon icon={faCreditCard} />
                        <strong>Total Pagado:</strong> {formatCurrency(stay.totalPagado)}
                      </div>
                    </div>
                    
                    {stay.habitaciones && (
                      <div className={styles.stayRow}>
                        <div className={styles.stayInfo}>
                          <FontAwesomeIcon icon={faBed} />
                          <strong>Habitaciones:</strong> {stay.habitaciones}
                        </div>
                      </div>
                    )}
                    
                    {stay.observaciones && (
                      <div className={styles.stayRow}>
                        <div className={styles.stayInfo}>
                          <FontAwesomeIcon icon={faInfoCircle} />
                          <strong>Observaciones:</strong> {stay.observaciones}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Renderizar modal de detalles del huésped
  const renderGuestDetailsModal = () => {
    if (!showModal || !selectedGuest) return null;

    return (
      <div className={styles.modalOverlay} onClick={closeModal}>
        <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
          <div className={styles.modalHeader}>
            <h2>
              <FontAwesomeIcon icon={faUsers} />
              Detalles del Huésped
            </h2>
            <button className={styles.closeButton} onClick={closeModal}>
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>

          <div className={styles.modalBody}>
            {loadingDetails ? (
              <div className={styles.loadingContainer}>
                <FontAwesomeIcon icon={faSpinner} spin />
                <span>Cargando detalles...</span>
              </div>
            ) : guestDetails && guestStatistics ? (
              <>
                {/* Información Personal */}
                <div className={styles.detailsSection}>
                  <h3>
                    <FontAwesomeIcon icon={faIdCard} />
                    Información Personal
                  </h3>
                  <div className={styles.detailsGrid}>
                    <div className={styles.detailItem}>
                      <strong>Documento:</strong>
                      <span>{guestDetails.tipoDocumento} - {guestDetails.IDHuesped}</span>
                    </div>
                    <div className={styles.detailItem}>
                      <strong>Nombre Completo:</strong>
                      <span>{guestDetails.nombres} {guestDetails.apellidos}</span>
                    </div>
                    <div className={styles.detailItem}>
                      <strong>Procedencia:</strong>
                      <span>
                        <FontAwesomeIcon icon={faMapMarkerAlt} />
                        {guestDetails.procedencia}
                      </span>
                    </div>
                    {guestDetails.telefono && (
                      <div className={styles.detailItem}>
                        <strong>Teléfono:</strong>
                        <span>
                          <FontAwesomeIcon icon={faPhone} />
                          {guestDetails.telefono}
                        </span>
                      </div>
                    )}
                    {guestDetails.email && (
                      <div className={styles.detailItem}>
                        <strong>Email:</strong>
                        <span>
                          <FontAwesomeIcon icon={faEnvelope} />
                          {guestDetails.email}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Estadísticas */}
                {renderGuestStatistics()}

                {/* Historial de Pagos */}
                {renderPaymentsHistory()}

                {/* Historial de Estancias */}
                {renderStaysHistory()}
              </>
            ) : (
              <div className={styles.errorContainer}>
                <FontAwesomeIcon icon={faExclamationCircle} />
                <span>Error al cargar los detalles del huésped</span>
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
          <h1 className={styles.title}>Gestión de Huéspedes</h1>
        </div>
        
        {renderNotification()}

        {/* Estadísticas */}
        <div className={styles.statsContainer}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>{totalGuests}</div>
            <div className={styles.statLabel}>
              <FontAwesomeIcon icon={faUsers} /> Total Huéspedes
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>{totalStays}</div>
            <div className={styles.statLabel}>
              <FontAwesomeIcon icon={faCalendarAlt} /> Total Estancias
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>{guestsWithPhone}</div>
            <div className={styles.statLabel}>
              <FontAwesomeIcon icon={faPhone} /> Con Teléfono
            </div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>{guestsWithEmail}</div>
            <div className={styles.statLabel}>
              <FontAwesomeIcon icon={faEnvelope} /> Con Email
            </div>
          </div>
        </div>
        
        {loading ? (
          <div className={styles.loadingSpinner}>
            <FontAwesomeIcon icon={faSpinner} spin />
            <span>Cargando huéspedes...</span>
          </div>
        ) : guests && guests.length > 0 ? (
          <div className={styles.tableContainer}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Documento</th>
                  <th>Nombre Completo</th>
                  <th>Procedencia</th>
                  <th>Contacto</th>
                  <th>Estancias</th>
                  <th>Primera Visita</th>
                  <th>Última Visita</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {guests.map((guest) => (
                  <tr key={guest.IDHuesped}>
                    <td>
                      <div className={styles.guestDocument}>
                        <div>{guest.tipoDocumento}</div>
                        <div>{guest.IDHuesped}</div>
                      </div>
                    </td>
                    <td className={styles.guestInfo}>
                      {guest.nombres} {guest.apellidos}
                    </td>
                    <td>{guest.procedencia}</td>
                    <td className={styles.contactInfo}>
                      {guest.telefono && (
                        <div>
                          <FontAwesomeIcon icon={faPhone} /> {guest.telefono}
                        </div>
                      )}
                      {guest.email && (
                        <div>
                          <FontAwesomeIcon icon={faEnvelope} /> {guest.email}
                        </div>
                      )}
                      {!guest.telefono && !guest.email && (
                        <span style={{ color: '#999' }}>Sin contacto</span>
                      )}
                    </td>
                    <td className={styles.statsCell}>
                      <strong>{guest.totalEstancias || 0}</strong>
                    </td>
                    <td className={styles.dateCell}>
                      {formatDate(guest.primeraEstancia)}
                    </td>
                    <td className={styles.dateCell}>
                      {formatDate(guest.ultimaEstancia)}
                    </td>
                    <td>
                      <div className={styles.actionButtons}>
                        <button
                          onClick={() => handleViewDetails(guest.IDHuesped)}
                          className={`${styles.actionButton} ${styles.viewButton}`}
                          title="Ver detalles"
                        >
                          <FontAwesomeIcon icon={faEye} />
                          Ver
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className={styles.noDataMessage}>
            <FontAwesomeIcon icon={faUsers} />
            <div>No hay huéspedes registrados con estancias en el hotel</div>
          </div>
        )}
      </div>

      {/* Modal de detalles del huésped */}
      {renderGuestDetailsModal()}
    </div>
  );
}