import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTimes, 
  faSpinner, 
  faDoorOpen, 
  faBed, 
  faMoneyBillWave, 
  faCheckCircle,
  faSave
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/roomsMo.module.css';

export default function EditRoomModal({ isOpen, onClose, onSubmit, room, roomTypes }) {
  const [formData, setFormData] = useState({
    NumeroHabitacion: '',
    IDTipo: '',
    Precio: '',
    Estado: 'Disponible'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Inicializar datos del formulario cuando se abre el modal con una habitación
  useEffect(() => {
    if (room && isOpen) {
      setFormData({
        NumeroHabitacion: room.NumeroHabitacion || '',
        IDTipo: room.IDTipo || '',
        Precio: room.Precio?.toString() || '',
        Estado: room.Estado || 'Disponible'
      });
    }
  }, [room, isOpen]);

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
    if (!formData.NumeroHabitacion.trim()) {
      setError('El número de habitación es obligatorio');
      setLoading(false);
      return;
    }

    if (!formData.IDTipo) {
      setError('Debe seleccionar un tipo de habitación');
      setLoading(false);
      return;
    }

    if (!formData.Precio || isNaN(formData.Precio)) {
      setError('El precio debe ser un número válido');
      setLoading(false);
      return;
    }

    try {
      await onSubmit({
        ...formData,
        IDHabitacion: room.IDHabitacion, // Mantener el ID original
        Precio: parseFloat(formData.Precio)
      });
    } catch (err) {
      setError(err.message || 'Error al actualizar la habitación');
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
            <FontAwesomeIcon icon={faBed} style={{ marginRight: '8px' }} />
            Editar Habitación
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
              <FontAwesomeIcon icon={faDoorOpen} style={{ marginRight: '8px' }} />
              Número de Habitación:
            </label>
            <div className={styles.inputWithIcon}>
              <input
                type="text"
                name="NumeroHabitacion"
                value={formData.NumeroHabitacion}
                onChange={handleChange}
                required
                minLength="1"
                placeholder="Ej: 101"
              />
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label>
              <FontAwesomeIcon icon={faBed} style={{ marginRight: '8px' }} />
              Tipo de Habitación:
            </label>
            <div className={styles.inputWithIcon}>
              <select
                name="IDTipo"
                value={formData.IDTipo}
                onChange={handleChange}
                required
                disabled={roomTypes.length === 0 || loading}
              >
                {roomTypes.length > 0 ? (
                  roomTypes.map(type => (
                    <option key={type.IDTipo} value={type.IDTipo}>
                      {type.NombreTipo}
                    </option>
                  ))
                ) : (
                  <option value="">Cargando tipos...</option>
                )}
              </select>
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label>
              <FontAwesomeIcon icon={faMoneyBillWave} style={{ marginRight: '8px' }} />
              Precio por noche:
            </label>
            <div className={styles.inputWithIcon}>
              <input
                type="number"
                name="Precio"
                value={formData.Precio}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
                placeholder="Ej: 99.99"
              />
            </div>
          </div>
          
          <div className={styles.formGroup}>
            <label>
              <FontAwesomeIcon icon={faCheckCircle} style={{ marginRight: '8px' }} />
              Estado:
            </label>
            <div className={styles.inputWithIcon}>
              <select
                name="Estado"
                value={formData.Estado}
                onChange={handleChange}
                required
                disabled={loading}
              >
                <option value="Disponible">Disponible</option>
                <option value="Ocupada">Ocupada</option>
                <option value="Mantenimiento">Mantenimiento</option>
              </select>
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
              disabled={loading || roomTypes.length === 0}
            >
              {loading ? (
                <>
                <FontAwesomeIcon icon={faSpinner} spin />
                <span style={{ marginLeft: '8px' }}>Actualizando...</span>
                </>
              ) : (
                <>
                <FontAwesomeIcon icon={faSave} />
                <span style={{ marginLeft: '8px' }}>Guardar Cambios</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}