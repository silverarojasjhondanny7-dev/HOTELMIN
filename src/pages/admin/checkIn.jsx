// pages/checkin/index.js
import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSpinner, 
  faBed, 
  faUserPlus,
  faCheckCircle,
  faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import GuestRegistrationModal from './RegisterModal';
import styles from '@/styles/checkIn.module.css';

export default function CheckInPage() {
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

  // Obtener habitaciones cuando se selecciona un piso
  useEffect(() => {
    if (!selectedFloor) return;

    const fetchRooms = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/Rooms?floorId=${selectedFloor}`);
        const data = await response.json();
        
        if (data.success) {
          setRooms(data.rooms);
        } else {
          throw new Error(data.message || 'Error al obtener habitaciones');
        }
      } catch (err) {
        console.error('Error fetching rooms:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, [selectedFloor]);

  // Manejar clic en botón de registro
  const handleRegisterButtonClick = (room) => {
    setSelectedRoom(room);
    setIsModalOpen(true);
  };

  // Manejar cierre del modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRoom(null);
  };

  // Manejar envío del formulario de registro
  const handleSubmitGuestRegistration = async (formData) => {
    try {
      const response = await fetch('/api/Guests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al registrar huésped');
      }

      // Actualizar la lista de habitaciones para reflejar los cambios
      const updatedRooms = rooms.map(room => {
        if (room.IDHabitacion === formData.roomId) {
          return {
            ...room,
            Estado: 'Ocupada'
          };
        }
        return room;
      });

      setRooms(updatedRooms);
      setSuccessMessage('Huésped registrado correctamente');
      
      // Limpiar mensaje después de 3 segundos
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);

      return data;
    } catch (error) {
      console.error('Error registering guest:', error);
      throw error;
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
        {/* Título y selector de piso en la misma fila */}
        <div className={styles.headerRow}>
          <h1 className={styles.title}>Check-In de Huéspedes</h1>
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
        
        {/* Mensajes de éxito/error */}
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

        {/* Tabla de habitaciones */}
        {selectedFloor && (
          <div className={styles.roomsTableContainer}>
            {loading ? (
              <div className={styles.loading}>
                <FontAwesomeIcon icon={faSpinner} spin />
                <span>Cargando habitaciones...</span>
              </div>
            ) : (
              <table className={styles.roomsTable}>
                <thead>
                  <tr>
                    <th>Habitación</th>
                    <th>Tipo</th>
                    <th>Precio</th>
                    <th>Descripción</th>
                    <th>Capacidad</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {rooms.length > 0 ? (
                    rooms.map((room) => (
                      <tr key={room.IDHabitacion}>
                        <td>
                          <FontAwesomeIcon icon={faBed} /> {room.NumeroHabitacion}
                        </td>
                        <td>{room.NombreTipo}</td>
                        <td>S/. {room.Precio}</td>
                        <td>{room.Descripcion}</td>
                        <td>{room.Capacidad}</td>
                        <td>
                          <span className={`${styles.status} ${room.Estado === 'Disponible' ? styles.available : 
                                          room.Estado === 'Ocupada' ? styles.occupied : styles.maintenance}`}>
                            {room.Estado}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => handleRegisterButtonClick(room)}
                            disabled={room.Estado !== 'Disponible'}
                            className={styles.registerButton}
                            title={room.Estado !== 'Disponible' ? 'Habitación no disponible' : 'Registrar huésped'}
                          >
                            <FontAwesomeIcon icon={faUserPlus} /> Registrar
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className={styles.noRoomsMessage}>
                        No hay habitaciones disponibles en este piso
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Modal de registro de huésped */}
      {isModalOpen && selectedRoom && (
        <GuestRegistrationModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          room={selectedRoom}
          onSubmit={handleSubmitGuestRegistration}
        />
      )}
    </div>
  );
}