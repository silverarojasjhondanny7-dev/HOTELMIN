// pages/RoomDetails.js
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCheckCircle,
  faExclamationCircle,
  faBed,
  faMoneyBillWave,
  faTag,
  faUsers,
  faDoorOpen,
  faCalendarAlt,
  faIdCard,
  faGlobe,
  faCreditCard,
  faTools,
  faTimes,
  faInfoCircle
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import styles from '@/styles/roomsD.module.css';

export default function RoomDetailsPage() {
  const [floors, setFloors] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedRoomDetails, setSelectedRoomDetails] = useState(null);
  const [loadingModal, setLoadingModal] = useState(false);
  const { user } = useAuth();
  const router = useRouter();

  // Obtener datos de pisos
  const fetchFloors = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/Floors');
      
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
      
      const floorsData = data.floors || [];
      setFloors(floorsData);
      
      // Establecer el primer piso como seleccionado por defecto
      if (floorsData.length > 0) {
        setSelectedFloor(floorsData[0].IDPiso);
        await fetchRoomsByFloor(floorsData[0].IDPiso);
      }
    } catch (err) {
      console.error('Error fetching floors:', err);
      setError(err.message || 'Error al obtener los pisos');
    } finally {
      setLoading(false);
    }
  };

  // Obtener habitaciones por piso
  const fetchRoomsByFloor = async (floorId) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/Rooms?floorId=${floorId}`);
      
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
      
      setRooms(data.rooms || []);
    } catch (err) {
      console.error('Error fetching rooms:', err);
      setError(err.message || 'Error al obtener las habitaciones');
    } finally {
      setLoading(false);
    }
  };

  // Obtener detalles completos de una habitación
  const fetchRoomDetails = async (roomId) => {
    try {
      setLoadingModal(true);
      
      const response = await fetch(`/api/Rooms?id=${roomId}`);
      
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
      
      setSelectedRoomDetails(data.room);
      setShowModal(true);
    } catch (err) {
      console.error('Error fetching room details:', err);
      setError(err.message || 'Error al obtener los detalles de la habitación');
    } finally {
      setLoadingModal(false);
    }
  };
  
  useEffect(() => {
    if (user) {
      fetchFloors();
    }
  }, [user]);

  // Manejar cambio de piso seleccionado
  const handleFloorChange = async (e) => {
    const floorId = e.target.value;
    setSelectedFloor(floorId);
    await fetchRoomsByFloor(floorId);
  };

  // Manejar clic en una habitación
  const handleRoomClick = (roomId) => {
    fetchRoomDetails(roomId);
  };

  // Cerrar modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedRoomDetails(null);
  };

  // Obtener nombre del piso seleccionado
  const getSelectedFloorName = () => {
    const floor = floors.find(f => f.IDPiso == selectedFloor);
    if (floor) {
      return floor.NumeroPiso === 0 ? 'Planta Baja' : `Piso ${floor.NumeroPiso}`;
    }
    return '';
  };

  // Formatear fecha
  const formatDate = (dateString) => {
    if (!dateString) return 'No disponible';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  // Color según estado de habitación
  const getStatusColor = (status) => {
    switch (status) {
      case 'Disponible':
        return styles.available;
      case 'Ocupada':
        return styles.occupied;
      case 'Mantenimiento':
        return styles.maintenance;
      default:
        return '';
    }
  };

  // Obtener ícono según estado de habitación
  const getStatusIcon = (status) => {
    switch (status) {
      case 'Disponible':
        return faDoorOpen;
      case 'Ocupada':
        return faUsers;
      case 'Mantenimiento':
        return faTools;
      default:
        return faInfoCircle;
    }
  };

  if (!user) {
    return (
      <div className="loading-container">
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
          <h1 className={styles.title}>Detalles de Habitaciones</h1>
          
          <div className={styles.filterContainer}>
            <label htmlFor="floorSelect">Seleccionar Piso:</label>
            <select 
              id="floorSelect" 
              className={styles.floorSelect}
              value={selectedFloor || ''}
              onChange={handleFloorChange}
              disabled={loading || floors.length === 0}
            >
              {floors.map((floor) => (
                <option key={floor.IDPiso} value={floor.IDPiso}>
                  {floor.NumeroPiso === 0 ? 'Planta Baja' : `Piso ${floor.NumeroPiso}`}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        {error && (
          <div className={styles.errorMessage}>
            <FontAwesomeIcon icon={faExclamationCircle} /> {error}
          </div>
        )}
        
        {successMessage && (
          <div className={styles.successMessage}>
            <FontAwesomeIcon icon={faCheckCircle} /> {successMessage}
          </div>
        )}
        
        {loading ? (
          <div className={styles.loadingSpinner}>
            <FontAwesomeIcon icon={faSpinner} spin />
            <span>Cargando...</span>
          </div>
        ) : (
          <>
            <h2 className={styles.floorTitle}>
              Habitaciones en {getSelectedFloorName()}
            </h2>
            
            {rooms && rooms.length > 0 ? (
              <div className={styles.roomGrid}>
                {rooms.map((room) => (
                  <div 
                    key={room.IDHabitacion} 
                    className={`${styles.roomCard} ${styles.clickable}`}
                    onClick={() => handleRoomClick(room.IDHabitacion)}
                  >
                    <div className={`${styles.roomHeader} ${getStatusColor(room.Estado)}`}>
                      <h3 className={styles.roomNumber}>Habitación {room.NumeroHabitacion}</h3>
                      <span className={styles.roomStatus}>{room.Estado}</span>
                    </div>
                    
                    <div className={styles.roomDetails}>
                      <div className={styles.detailItem}>
                        <FontAwesomeIcon icon={faTag} className={styles.detailIcon} />
                        <span>Tipo: {room.NombreTipo}</span>
                      </div>
                      
                      <div className={styles.detailItem}>
                        <FontAwesomeIcon icon={faMoneyBillWave} className={styles.detailIcon} />
                        <span>Precio: ${room.Precio}</span>
                      </div>
                      
                      <div className={styles.viewMoreLink}>
                        <FontAwesomeIcon icon={faInfoCircle} /> Ver detalles
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.noDataMessage}>
                No hay habitaciones registradas en este piso
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal de Detalles de Habitación */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                Habitación {selectedRoomDetails?.NumeroHabitacion || ''}
              </h2>
              <button onClick={closeModal} className={styles.closeButton}>
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            {loadingModal ? (
              <div className={styles.modalLoading}>
                <FontAwesomeIcon icon={faSpinner} spin />
                <span>Cargando detalles...</span>
              </div>
            ) : (
              <div className={styles.modalBody}>
                <div className={`${styles.statusBadge} ${getStatusColor(selectedRoomDetails?.Estado)}`}>
                  <FontAwesomeIcon icon={getStatusIcon(selectedRoomDetails?.Estado)} />
                  {selectedRoomDetails?.Estado}
                </div>

                <div className={styles.detailSection}>
                  <h3 className={styles.sectionTitle}>Información General</h3>
                  <div className={styles.detailRow}>
                    <div className={styles.detailLabel}>
                      <FontAwesomeIcon icon={faBed} /> Tipo:
                    </div>
                    <div className={styles.detailValue}>{selectedRoomDetails?.NombreTipo}</div>
                  </div>
                  <div className={styles.detailRow}>
                    <div className={styles.detailLabel}>
                      <FontAwesomeIcon icon={faMoneyBillWave} /> Precio:
                    </div>
                    <div className={styles.detailValue}>${selectedRoomDetails?.Precio}</div>
                  </div>
                  <div className={styles.detailRow}>
                    <div className={styles.detailLabel}>
                      <FontAwesomeIcon icon={faUsers} /> Capacidad:
                    </div>
                    <div className={styles.detailValue}>{selectedRoomDetails?.Capacidad} personas</div>
                  </div>
                  <div className={styles.detailRow}>
                    <div className={styles.detailLabel}>
                      <FontAwesomeIcon icon={faTag} /> Piso:
                    </div>
                    <div className={styles.detailValue}>
                      {selectedRoomDetails?.NumeroPiso === 0 
                        ? 'Planta Baja' 
                        : `Piso ${selectedRoomDetails?.NumeroPiso}`}
                    </div>
                  </div>
                  {selectedRoomDetails?.Descripcion && (
                    <div className={styles.detailRow}>
                      <div className={styles.detailLabel}>
                        <FontAwesomeIcon icon={faInfoCircle} /> Descripción:
                      </div>
                      <div className={styles.detailValue}>{selectedRoomDetails.Descripcion}</div>
                    </div>
                  )}
                </div>

                {selectedRoomDetails?.Estado === 'Ocupada' && selectedRoomDetails?.estancia ? (
                  <>
                    <div className={styles.detailSection}>
                      <h3 className={styles.sectionTitle}>Información de Estancia</h3>
                      <div className={styles.detailRow}>
                        <div className={styles.detailLabel}>
                          <FontAwesomeIcon icon={faCalendarAlt} /> Fecha de Entrada:
                        </div>
                        <div className={styles.detailValue}>{formatDate(selectedRoomDetails.estancia.fechEntrada)}</div>
                      </div>
                      <div className={styles.detailRow}>
                        <div className={styles.detailLabel}>
                          <FontAwesomeIcon icon={faCalendarAlt} /> Fecha de Salida:
                        </div>
                        <div className={styles.detailValue}>
                          {selectedRoomDetails.estancia.fechSalida 
                            ? formatDate(selectedRoomDetails.estancia.fechSalida) 
                            : 'No registrada'}
                        </div>
                      </div>
                      <div className={styles.detailRow}>
                        <div className={styles.detailLabel}>
                          <FontAwesomeIcon icon={faInfoCircle} /> Estado:
                        </div>
                        <div className={styles.detailValue}>{selectedRoomDetails.estancia.EstadoEstancia}</div>
                      </div>
                    </div>

                    {selectedRoomDetails.estancia.huespedes && selectedRoomDetails.estancia.huespedes.length > 0 && (
                      <div className={styles.detailSection}>
                        <h3 className={styles.sectionTitle}>Huéspedes</h3>
                        {selectedRoomDetails.estancia.huespedes.map((huesped, index) => (
                          <div key={index} className={styles.guestCard}>
                            <div className={styles.detailRow}>
                              <div className={styles.detailLabel}>
                                <FontAwesomeIcon icon={faIdCard} /> Documento:
                              </div>
                              <div className={styles.detailValue}>
                                {huesped.tipoDocumento}: {huesped.IDHuesped}
                              </div>
                            </div>
                            <div className={styles.detailRow}>
                              <div className={styles.detailLabel}>
                                <FontAwesomeIcon icon={faUsers} /> Nombre:
                              </div>
                              <div className={styles.detailValue}>{huesped.nombres} {huesped.apellidos}</div>
                            </div>
                            <div className={styles.detailRow}>
                              <div className={styles.detailLabel}>
                                <FontAwesomeIcon icon={faGlobe} /> Procedencia:
                              </div>
                              <div className={styles.detailValue}>{huesped.procedencia}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                ) : selectedRoomDetails?.Estado === 'Ocupada' ? (
                  <div className={styles.noDataAlert}>
                    <FontAwesomeIcon icon={faExclamationCircle} />
                    Esta habitación está marcada como ocupada, pero no se encontraron datos de estancia.
                  </div>
                ) : null}

                {selectedRoomDetails?.servicios && selectedRoomDetails.servicios.length > 0 && (
                  <div className={styles.detailSection}>
                    <h3 className={styles.sectionTitle}>Servicios Contratados</h3>
                    <table className={styles.servicesTable}>
                      <thead>
                        <tr>
                          <th>Descripción</th>
                          <th>Costo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {selectedRoomDetails.servicios.map((servicio, index) => (
                          <tr key={index}>
                            <td>{servicio.descripcion}</td>
                            <td>${servicio.costo}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <td><strong>Total</strong></td>
                          <td>
                            <strong>
                              ${selectedRoomDetails.servicios.reduce((total, servicio) => total + parseFloat(servicio.costo), 0).toFixed(2)}
                            </strong>
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}