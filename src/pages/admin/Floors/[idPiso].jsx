import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faSpinner,
  faCheckCircle,
  faExclamationCircle,
  faEdit,
  faTrash,
  faList,
  faImages
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from '../Menu';
import AddRoomModal from './AddRoomModal';
import EditRoomModal from './EditRoomModal';
import AddRoomTypeModal from './AddRoomTypeModal';
import RoomImagesModal from './RoomImagesModal';
import styles from '@/styles/roomsH.module.css';

export default function FloorRoomsPage() {
  const [rooms, setRooms] = useState([]);
  const [floor, setFloor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [isEditRoomModalOpen, setIsEditRoomModalOpen] = useState(false);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [isRoomImagesModalOpen, setIsRoomImagesModalOpen] = useState(false); // Nuevo estado para el modal de imágenes
  const [successMessage, setSuccessMessage] = useState('');
  const [roomTypes, setRoomTypes] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const { user } = useAuth();
  const router = useRouter();
  const { idPiso } = router.query;

  const fetchFloorData = async () => {
    try {
      const response = await fetch(`/api/Floors?id=${idPiso}`);
      if (!response.ok) throw new Error('Error al obtener el piso');
      const data = await response.json();
      setFloor(data.floor);
    } catch (err) {
      console.error('Error fetching floor:', err);
      setError('Error al cargar los datos del piso');
    }
  };

  const fetchRooms = async () => {
    try {
      const response = await fetch(`/api/Rooms?floorId=${idPiso}`);
      if (!response.ok) throw new Error('Error al obtener habitaciones');
      const data = await response.json();
      
      // Asegurar que los precios sean números
      const roomsWithNumericPrices = data.rooms?.map(room => ({
        ...room,
        Precio: Number(room.Precio)
      })) || [];
      
      setRooms(roomsWithNumericPrices);
    } catch (err) {
      console.error('Error fetching rooms:', err);
      setError('Error al cargar las habitaciones');
    }
  };

  const fetchRoomTypes = async () => {
    try {
      const response = await fetch('/api/RoomTypes');
      if (!response.ok) throw new Error('Error al obtener tipos');
      const data = await response.json();
      setRoomTypes(data.types || []);
    } catch (err) {
      console.error('Error fetching room types:', err);
      setError('Error al cargar los tipos de habitación');
    }
  };

  useEffect(() => {
    if (!idPiso || !user) return;

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        await Promise.all([
          fetchFloorData(),
          fetchRooms(),
          fetchRoomTypes()
        ]);
      } catch (err) {
        console.error('Error loading data:', err);
        setError('Error al cargar los datos');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [idPiso, user]);

  const handleAddRoom = async (formData) => {
    try {
      const response = await fetch('/api/Rooms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          IDPiso: idPiso
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error al agregar habitación');
      }

      await fetchRooms();
      setIsRoomModalOpen(false);
      setSuccessMessage('Habitación agregada correctamente');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error adding room:', err);
      setError(err.message || 'Error al agregar habitación');
    }
  };

  const handleEditRoom = async (formData) => {
    try {
      const response = await fetch(`/api/Rooms?id=${formData.IDHabitacion}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error al actualizar habitación');
      }

      await fetchRooms();
      setIsEditRoomModalOpen(false);
      setSuccessMessage('Habitación actualizada correctamente');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error updating room:', err);
      setError(err.message || 'Error al actualizar habitación');
    }
  };

  const handleDeleteRoom = async (roomId) => {
    if (!confirm('¿Está seguro de eliminar esta habitación? Esta acción no se puede deshacer.')) {
      return;
    }
    
    try {
      const response = await fetch(`/api/Rooms?id=${roomId}`, {
        method: 'DELETE'
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error al eliminar habitación');
      }

      await fetchRooms();
      setSuccessMessage('Habitación eliminada correctamente');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error deleting room:', err);
      setError(err.message || 'Error al eliminar habitación');
    }
  };

  const handleAddRoomType = async (formData) => {
    try {
      const response = await fetch('/api/RoomTypes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error al agregar tipo de habitación');
      }

      await fetchRoomTypes();
      setIsTypeModalOpen(false);
      setSuccessMessage('Tipo de habitación agregado correctamente');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Error adding room type:', err);
      setError(err.message || 'Error al agregar tipo de habitación');
    }
  };

  const openEditModal = (room) => {
    setSelectedRoom(room);
    setIsEditRoomModalOpen(true);
  };

  const openRoomImages = (room) => {
    setSelectedRoom(room);
    setIsRoomImagesModalOpen(true); // Abre el modal de imágenes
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
        <div className={styles.header}>
          <h1 className={styles.title}>
            Habitaciones del {floor?.NumeroPiso === 0 ? 'Planta Baja' : `Piso ${floor?.NumeroPiso}`}
          </h1>
          <div className={styles.buttonGroup}>
            <button 
              className={`${styles.addButton} ${styles.typeButton}`} 
              onClick={() => setIsTypeModalOpen(true)}
              disabled={loading}
            >
              <FontAwesomeIcon icon={faList} /> Agregar Tipo de Habitación
            </button>
            <button 
              className={styles.addButton} 
              onClick={() => setIsRoomModalOpen(true)}
              disabled={loading}
            >
              <FontAwesomeIcon icon={faPlus} /> Agregar Habitación
            </button>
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
          <div className="loading-spinner">
            <FontAwesomeIcon icon={faSpinner} spin />
            <span>Cargando...</span>
          </div>
        ) : (
          <div className={styles.tableContainer}>
            <table className={styles.roomsTable}>
              <thead>
                <tr>
                  <th>Número</th>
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
                      <td>{room.NumeroHabitacion}</td>
                      <td>{room.NombreTipo}</td>
                      <td>${room.Precio.toFixed(2)}</td>
                      <td>{room.Descripcion}</td>
                      <td>{room.Capacidad}</td>
                      <td>
                        <span className={`${styles.status} ${styles[room.Estado.toLowerCase()]}`}>
                          {room.Estado}
                        </span>
                      </td>
                      <td>
                        <button 
                          className={styles.actionButton}
                          onClick={() => openEditModal(room)}
                          title="Editar habitación"
                        >
                          <FontAwesomeIcon icon={faEdit} />
                        </button>
                        <button 
                          className={`${styles.actionButton} ${styles.imagesButton}`}
                          onClick={() => openRoomImages(room)}
                          title="Gestionar imágenes"
                        >
                          <FontAwesomeIcon icon={faImages} />
                        </button>
                        <button 
                          className={`${styles.actionButton} ${styles.deleteButton}`}
                          onClick={() => handleDeleteRoom(room.IDHabitacion)}
                          title="Eliminar habitación"
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className={styles.noDataMessage}>
                      No hay habitaciones registradas en este piso
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AddRoomModal 
        isOpen={isRoomModalOpen} 
        onClose={() => setIsRoomModalOpen(false)} 
        onSubmit={handleAddRoom} 
        roomTypes={roomTypes}
      />

      <EditRoomModal 
        isOpen={isEditRoomModalOpen} 
        onClose={() => setIsEditRoomModalOpen(false)} 
        onSubmit={handleEditRoom} 
        room={selectedRoom}
        roomTypes={roomTypes}
      />

      <AddRoomTypeModal 
        isOpen={isTypeModalOpen} 
        onClose={() => setIsTypeModalOpen(false)} 
        onSubmit={handleAddRoomType} 
      />

      {/* Modal para gestionar imágenes de habitación */}
      <RoomImagesModal 
        isOpen={isRoomImagesModalOpen}
        onClose={() => setIsRoomImagesModalOpen(false)}
        roomId={selectedRoom?.IDHabitacion}
        roomNumber={selectedRoom?.NumeroHabitacion}
      />
    </div>
  );
}