import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSpinner, 
  faBed, 
  faCalendarPlus,
  faCheckCircle,
  faExclamationCircle,
  faCalendarCheck,
  faCalendarTimes
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import ReservationModal from './ReservasModal';
import styles from '@/styles/checkIn.module.css';

export default function ReservasPage() {
  const { user } = useAuth();
  const [floors, setFloors] = useState([]);
  const [selectedFloor, setSelectedFloor] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [searchParams, setSearchParams] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 86400000).toISOString().split('T')[0]
  });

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

  // Obtener todas las habitaciones del piso seleccionado
  useEffect(() => {
    if (!selectedFloor) return;

    const fetchRooms = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams({
          floorId: selectedFloor,
          startDate: searchParams.startDate,
          endDate: searchParams.endDate
        });
        
        const response = await fetch(`/api/available?${queryParams}`);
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
  }, [selectedFloor, searchParams]);

  const handleReserveButtonClick = (room) => {
    setSelectedRoom(room);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedRoom(null);
  };

  const handleSubmitReservation = async (formData) => {
    try {
      const response = await fetch('/api/reservar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Error al crear reserva');
      }

      // Actualizar la lista de habitaciones para reflejar la reserva
      const updatedRooms = rooms.map(room => {
        if (room.IDHabitacion === formData.roomId) {
          return {
            ...room,
            Estado: 'Reservada'
          };
        }
        return room;
      });

      setRooms(updatedRooms);
      setSuccessMessage('Reserva creada correctamente');
      
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);

      return data;
    } catch (error) {
      console.error('Error creating reservation:', error);
      throw error;
    }
  };

  const handleSearchParamsChange = (e) => {
    const { name, value } = e.target;
    setSearchParams(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // FUNCIÓN MODIFICADA: Ahora siempre permite reservar
  const canReserveRoom = (room) => {
    return true; // Siempre permite reservar
  };

  const getReserveButtonTitle = (room) => {
    if (room.Estado === 'Mantenimiento') {
      return 'Habitación en mantenimiento - Reserva disponible';
    }
    if (room.Estado === 'Reservada') {
      return 'Habitación ya reservada - Nueva reserva disponible';
    }
    return 'Reservar habitación';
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
          <h1 className={styles.title}>Gestión de Reservas</h1>
          
          <div className={styles.searchParams}>            
            <div className={styles.floorSelector}>
              <label htmlFor="floor-select">Piso:</label>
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
                <span>Cargando habitaciones...</span>
              </div>
            ) : (
              <table className={styles.roomsTable}>
                <thead>
                  <tr>
                    <th>Habitación</th>
                    <th>Tipo</th>
                    <th>Precio (noche)</th>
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
                          <span className={`${styles.status} ${
                            room.Estado === 'Disponible' ? styles.available : 
                            room.Estado === 'Ocupada' ? styles.occupied : 
                            room.Estado === 'Reservada' ? styles.reserved : 
                            styles.maintenance
                          }`}>
                            {room.Estado}
                          </span>
                        </td>
                        <td>
                          <button
                            onClick={() => handleReserveButtonClick(room)}
                            disabled={false}
                            className={styles.registerButton}
                            title={getReserveButtonTitle(room)}
                          >
                            <FontAwesomeIcon icon={faCalendarPlus} /> Reservar
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className={styles.noRoomsMessage}>
                        No hay habitaciones en este piso
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {isModalOpen && selectedRoom && (
        <ReservationModal
          isOpen={isModalOpen}
          onClose={handleCloseModal}
          room={selectedRoom}
          onSubmit={handleSubmitReservation}
          initialDates={{
            startDate: searchParams.startDate,
            endDate: searchParams.endDate
          }}
        />
      )}
    </div>
  );
}