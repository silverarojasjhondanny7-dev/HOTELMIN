import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTimes, 
  faSpinner, 
  faBed, 
  faList,
  faUsers
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/roomsM.module.css';

export default function AddRoomTypeModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState({
    NombreTipo: '',
    Descripcion: '',
    Capacidad: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validaciones básicas
    if (!formData.NombreTipo.trim()) {
      setError('El nombre del tipo de habitación es obligatorio');
      setLoading(false);
      return;
    }

    if (!formData.Capacidad || isNaN(formData.Capacidad) || parseInt(formData.Capacidad) <= 0) {
      setError('La capacidad debe ser un número positivo');
      setLoading(false);
      return;
    }

    try {
      await onSubmit({
        ...formData,
        Capacidad: parseInt(formData.Capacidad)
      });
      
      // Resetear el formulario después de enviar
      setFormData({
        NombreTipo: '',
        Descripcion: '',
        Capacidad: ''
      });
    } catch (err) {
      setError(err.message || 'Error al agregar el tipo de habitación');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>
            <FontAwesomeIcon icon={faList} style={{ marginRight: '8px' }} />
            Agregar Tipo de Habitación
          </h2>
          <button 
            onClick={onClose} 
            className={styles.closeButton}
            disabled={loading}
          >
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
        
        {error && (
          <div className={styles.errorMessage}>
            <FontAwesomeIcon icon={faTimes} style={{ marginRight: '8px' }} />
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label>
              <FontAwesomeIcon icon={faBed} style={{ marginRight: '8px' }} />
              Nombre del Tipo:
            </label>
            <div className={styles.inputWithIcon}>
              <input
                type="text"
                name="NombreTipo"
                value={formData.NombreTipo}
                onChange={handleChange}
                required
                placeholder="Ej: Suite Deluxe"
              />
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label>
              <FontAwesomeIcon icon={faList} style={{ marginRight: '8px' }} />
              Descripción:
            </label>
            <div className={styles.inputWithIcon}>
              <textarea
                name="Descripcion"
                value={formData.Descripcion}
                onChange={handleChange}
                placeholder="Descripción detallada del tipo de habitación"
                rows="3"
              />
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label>
              <FontAwesomeIcon icon={faUsers} style={{ marginRight: '8px' }} />
              Capacidad:
            </label>
            <div className={styles.inputWithIcon}>
              <input
                type="number"
                name="Capacidad"
                value={formData.Capacidad}
                onChange={handleChange}
                min="1"
                required
                placeholder="Ej: 2"
              />
            </div>
          </div>
          
          <div className={styles.formActions}>
            <button 
              type="button" 
              onClick={onClose} 
              className={styles.cancelButton}
              disabled={loading}
            >
              <FontAwesomeIcon icon={faTimes} />
              <span style={{ marginLeft: '8px' }}>Cancelar</span>
            </button>
            <button 
              type="submit" 
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? (
                <>
                <FontAwesomeIcon icon={faSpinner} spin />
                <span style={{ marginLeft: '8px' }}>Procesando...</span>
                </>
              ) : (
                <>
                <FontAwesomeIcon icon={faList} />
                <span style={{ marginLeft: '8px' }}>Agregar Tipo</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}