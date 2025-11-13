import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faSpinner,
  faCheckCircle,
  faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import AddFloorModal from './AddFloorModal';
import styles from '@/styles/floors.module.css';

export default function FloorsPage() {
  const [floors, setFloors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const { user } = useAuth();
  const router = useRouter();

  // Verificar si el usuario es administrador
  useEffect(() => {
    if (user && user.IDRol !== 1) {
      router.push('/dashboard');
    }
  }, [user, router]);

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
      
      setFloors(data.floors || []);
    } catch (err) {
      console.error('Error fetching floors:', err);
      setError(err.message || 'Error al obtener los pisos');
      
      // Mostrar detalles adicionales en desarrollo
      if (process.env.NODE_ENV === 'development') {
        console.error('Error details:', {
          message: err.message,
          stack: err.stack
        });
      }
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    if (user) {
      fetchFloors();
    }
  }, [user]);

  // Agregar nuevo piso
  const handleAddFloor = async (formData) => {
    try {
      const response = await fetch('/api/Floors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Error al agregar el piso');
      }
      
      if (data.success) {
        await fetchFloors(); // Recargar los pisos para tener datos actualizados
        setIsModalOpen(false);
        setSuccessMessage('Piso agregado correctamente');
        setTimeout(() => setSuccessMessage(''), 3000);
        return data;
      } else {
        throw new Error(data.message || 'Error al agregar el piso');
      }
    } catch (err) {
      console.error('Error adding floor:', err);
      throw err;
    }
  };

  // Manejar clic en un piso para ver sus habitaciones
  const handleFloorClick = (idPiso) => {
    router.push(`/Floors/${idPiso}`);
  };

  if (!user) {
    return (
      <div className="loading-container">
        <FontAwesomeIcon icon={faSpinner} spin />
        <span>Cargando...</span>
      </div>
    );
  }

  // Si no es administrador, no mostrar esta página
  if (user.IDRol !== 1) {
    return null;
  }

  return (
    <div>
      <Dashboard />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Gestión de Habitaciones</h1>
          <button 
            className={styles.addButton} 
            onClick={() => setIsModalOpen(true)}
          >
            <FontAwesomeIcon icon={faPlus} /> Agregar Piso
          </button>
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
          <div className={styles.floorCardContainer}>
            {floors && floors.length > 0 ? (
              floors.map((floor) => (
                <div 
                  key={floor.IDPiso} 
                  className={styles.floorCard}
                  onClick={() => router.push(`/admin/Floors/${floor.IDPiso}`)}
                >
                  <div className={styles.floorNumber}>{floor.NumeroPiso}</div>
                  <div className={styles.floorLabel}>
                    {floor.NumeroPiso === 0 ? 'Planta Baja' : `Piso ${floor.NumeroPiso}`}
                  </div>
                </div>
              ))
            ) : (
              <div className={styles.noDataMessage}>
                No hay pisos registrados
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal para agregar piso */}
      <AddFloorModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleAddFloor} 
      />
    </div>
  );
}