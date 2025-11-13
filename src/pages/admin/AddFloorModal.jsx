import { useState } from 'react';
import styles from '@/styles/floors.module.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faTimes, faExclamationCircle, faSpinner } from '@fortawesome/free-solid-svg-icons';

export default function AddFloorModal({ isOpen, onClose, onSubmit }) {
  const [floorNumber, setFloorNumber] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validaciones
    if (floorNumber === '') {
      setError('El número de piso es obligatorio');
      return;
    }
    
    if (isNaN(Number(floorNumber))) {
      setError('El número de piso debe ser un valor numérico');
      return;
    }
    
    if (Number(floorNumber) < 0) {
      setError('El número de piso debe ser un valor positivo o cero');
      return;
    }
    
    try {
      setIsSubmitting(true);
      await onSubmit({ NumeroPiso: Number(floorNumber) }); // Convertir a número explícitamente
      setFloorNumber('');
    } catch (err) {
      setError(err.message || 'Error al agregar el piso');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFloorNumber('');
    setError('');
    onClose();
  };

  return (
    <div className={styles.modalBackdrop}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>Agregar Nuevo Piso</h2>
          <button className={styles.closeButton} onClick={handleClose} type="button">
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          {error && (
            <div className={styles.errorMessage}>
              <FontAwesomeIcon icon={faExclamationCircle} /> {error}
            </div>
          )}
          
          <div className={styles.formGroup}>
            <label htmlFor="floorNumber">Número de Piso:</label>
            <input
              type="number"
              id="floorNumber"
              value={floorNumber}
              onChange={(e) => setFloorNumber(e.target.value)}
              min="0"
              className={styles.formControl}
              disabled={isSubmitting}
            />
            <small className={styles.formText}>
              Ingrese 0 para Planta Baja
            </small>
          </div>
          
          <div className={styles.modalFooter}>
            <button 
              type="button" 
              className={styles.cancelButton}
              onClick={handleClose}
              disabled={isSubmitting}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className={styles.submitButton}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <FontAwesomeIcon icon={faSpinner} spin /> Guardando...
                </>
              ) : 'Guardar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}