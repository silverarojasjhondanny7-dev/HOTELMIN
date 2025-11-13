// ===== PAGES/ADMIN/CHECKOUT.JS =====
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSpinner, 
  faBed, 
  faSignOutAlt,
  faCheckCircle,
  faExclamationCircle,
  faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import CheckOutModal from './CheckOutModal';
import styles from '@/styles/checkOut.module.css';

export default function CheckOutPage() {
  const { user } = useAuth();
  const [floors, setFloors] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  // Obtener lista de pisos
  useEffect(() => {
    const fetchFloors = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/Floors');
        const data = await response.json();
        
        if (data.success) {
          setFloors(data.floors);
          if (data.floors.length > 0) {
            setSelectedFloor(data.floors[0].IDPiso);
          }
        } else {
          throw new Error(data.message || 'Error al obtener pisos');
        }
      } catch (err) {
        console.error('Error fetching floors:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchFloors();
  }, []);

  // Obtener habitaciones ocupadas cuando se selecciona un piso
  useEffect(() => {
    if (!selectedFloor) return;

    const fetchOccupiedRooms = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/checkOut?floorId=${selectedFloor}`);
        const data = await response.json();
        
        if (data.success) {
          setRooms(data.rooms);
        } else {
          throw new Error(data.message || 'Error al obtener habitaciones ocupadas');
        }
      } catch (err) {
        console.error('Error fetching occupied rooms:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOccupiedRooms();
  }, [selectedFloor]);

  const handleCheckOutButtonClick = (room) => {
    setSelectedRoom(room);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRoom(null);
  };

  const handleSubmitCheckOut = async (roomId, estanciaId, forceEarlyCheckOut = false) => {
    try {
      const response = await fetch('/api/checkOut', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ roomId, estanciaId, forceEarlyCheckOut })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al realizar el check-out');
      }

      // Actualizar la lista de habitaciones
      const updatedRooms = rooms.filter(room => room.IDHabitacion !== roomId);
      setRooms(updatedRooms);
      
      setSuccessMessage('Check-out realizado correctamente');
      setTimeout(() => setSuccessMessage(''), 3000);

      return data;
    } catch (error) {
      console.error('Error processing check-out:', error);
      throw error;
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStayDuration = (fechEntrada, tipoEstancia) => {
    const checkInDate = new Date(fechEntrada);
    const now = new Date();
    const diffHours = Math.abs(now - checkInDate) / (1000 * 60 * 60);
    
    // Para reservas, mostrar diferente información
    if (tipoEstancia === 'Reserva') {
      const diffDays = Math.floor(diffHours / 24);
      if (diffDays === 0) {
        return `${Math.round(diffHours)} horas (Reserva de hoy)`;
      } else {
        return `${diffDays} días (Reserva)`;
      }
    }
    
    // Para alquileres
    if (diffHours < 24) {
      return `${Math.round(diffHours)} horas`;
    } else {
      return `${Math.floor(diffHours / 24)} días`;
    }
  };

  const isEarlyStay = (fechEntrada, tipoEstancia) => {
    if (tipoEstancia === 'Reserva') return false; // Las reservas no tienen "early stay"
    
    const checkInDate = new Date(fechEntrada);
    const now = new Date();
    const diffHours = Math.abs(now - checkInDate) / (1000 * 60 * 60);
    return diffHours < 24;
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
          <h1 className={styles.title}>Check-Out de Huéspedes</h1>
          
          <div className={styles.floorSelector}>
            <label htmlFor="floor-select">Seleccione un piso:</label>
            <select
              id="floor-select"
              value={selectedFloor}
              onChange={(e) => setSelectedFloor(e.target.value)}
              disabled={loading}
            >
              <option value="">Seleccione un piso</option>
              {floors.map((floor) => (
                <option key={floor.IDPiso} value={floor.IDPiso}>
                  {floor.NumeroPiso === 0 ? 'Planta Baja' : `Piso ${floor.NumeroPiso}`}
                </option>
              ))}
            </select>
          </div>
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

        {selectedFloor && (
          <div className={styles.roomsTableContainer}>
            {loading ? (
              <div className={styles.loading}>
                <FontAwesomeIcon icon={faSpinner} spin />
                <span>Cargando habitaciones ocupadas...</span>
              </div>
            ) : (
              <table className={styles.roomsTable}>
                <thead>
                  <tr>
                    <th>Habitación</th>
                    <th>Tipo</th>
                    <th>Precio</th>
                    <th>Huéspedes</th>
                    <th>Fecha de Entrada</th>
                    <th>Tipo de Estancia</th>
                    <th>Tiempo Ocupada</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {rooms.length > 0 ? (
                    rooms.map((room) => {
                      const isEarly = isEarlyStay(room.fechEntrada, room.tipoEstancia);
                      
                      return (
                        <tr key={room.IDHabitacion}>
                          <td>
                            <FontAwesomeIcon icon={faBed} /> {room.NumeroHabitacion}
                          </td>
                          <td>{room.NombreTipo}</td>
                          <td>S/. {room.Precio}</td>
                          <td>{room.huespedes}</td>
                          <td>
                            <FontAwesomeIcon icon={faCalendarAlt} /> {formatDate(room.fechEntrada)}
                          </td>
                          <td>
                            <span className={`${styles.stayType} ${styles[room.tipoEstancia.toLowerCase()]}`}>
                              {room.tipoEstancia}
                            </span>
                          </td>
                          <td className={isEarly ? styles.earlyStay : ''}>
                            {getStayDuration(room.fechEntrada, room.tipoEstancia)}
                          </td>
                          <td>
                            <button
                              onClick={() => handleCheckOutButtonClick(room)}
                              className={styles.checkOutButton}
                            >
                              <FontAwesomeIcon icon={faSignOutAlt} /> Check-Out
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="8" className={styles.noRoomsMessage}>
                        No hay habitaciones ocupadas en este piso
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      <CheckOutModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        room={selectedRoom}
        onSubmit={handleSubmitCheckOut}
      />
    </div>
  );
}