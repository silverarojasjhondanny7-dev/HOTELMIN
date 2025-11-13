import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faSpinner,
  faExclamationTriangle,
  faSignOutAlt,
  faTimes,
  faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/checkOut.module.css';

export default function CheckOutModal({ isOpen, onClose, room, onSubmit }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showEarlyCheckoutWarning, setShowEarlyCheckoutWarning] = useState(false);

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

  const calculateStayDuration = () => {
    const checkInDate = new Date(room.fechEntrada);
    const now = new Date();
    const diffTime = Math.abs(now - checkInDate);
    const diffHours = Math.ceil(diffTime / (1000 * 60 * 60));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffHours < 24) {
      return `${diffHours} hora(s)`;
    }
    return `${diffDays} día(s)`;
  };

  const isEarlyCheckout = () => {
    const checkInDate = new Date(room.fechEntrada);
    const now = new Date();
    const diffHours = Math.abs(now - checkInDate) / (1000 * 60 * 60);
    return diffHours < 24;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setIsSubmitting(true);
      setErrorMessage('');
      
      // Verificar si es un check-out anticipado
      if (isEarlyCheckout() && !showEarlyCheckoutWarning) {
        setShowEarlyCheckoutWarning(true);
        setIsSubmitting(false);
        return;
      }
      
      await onSubmit(
        room.IDHabitacion, 
        room.IDEstancia,
        showEarlyCheckoutWarning
      );
      
      onClose();
    } catch (error) {
      console.error('Error submitting checkout:', error);
      setErrorMessage(error.message || 'Error al procesar el check-out');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>Confirmar Check-Out</h2>
          <button className={styles.closeButton} onClick={onClose}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.roomInfo}>
            <h3>Habitación {room.NumeroHabitacion}</h3>
            <p><strong>Tipo:</strong> {room.NombreTipo}</p>
            <p><strong>Precio por noche:</strong> S/. {room.Precio}</p>
            <p>
              <FontAwesomeIcon icon={faCalendarAlt} /> <strong>Fecha de entrada:</strong> {formatDate(room.fechEntrada)}
            </p>
            <p><strong>Duración de la estancia:</strong> {calculateStayDuration()}</p>
            <p><strong>Huéspedes:</strong> {room.huespedes}</p>
          </div>

          {showEarlyCheckoutWarning ? (
            <div className={styles.warningBox}>
              <FontAwesomeIcon icon={faExclamationTriangle} size="2x" />
              <h3>¡Check-Out Anticipado!</h3>
              <p>La habitación no ha cumplido el tiempo mínimo de estancia (24 horas).</p>
              <p>¿Está seguro que desea realizar el check-out de todas formas?</p>
              <p>Esta acción no se puede deshacer.</p>
            </div>
          ) : (
            <div className={styles.confirmationBox}>
              <FontAwesomeIcon icon={faExclamationTriangle} size="lg" />
              <p>¿Está seguro que desea realizar el check-out de esta habitación?</p>
              <p>Esta acción finalizará la estancia y liberará la habitación.</p>
              {isEarlyCheckout() && (
                <p className={styles.earlyWarning}>
                  <FontAwesomeIcon icon={faExclamationTriangle} /> 
                  Advertencia: La habitación lleva menos de 24 horas ocupada.
                </p>
              )}
            </div>
          )}

          {errorMessage && (
            <div className={styles.errorMessage}>
              <FontAwesomeIcon icon={faExclamationTriangle} /> {errorMessage}
            </div>
          )}
        </div>

        <div className={styles.modalFooter}>
          <button 
            className={styles.cancelButton} 
            onClick={() => {
              setShowEarlyCheckoutWarning(false);
              onClose();
            }}
            disabled={isSubmitting}
          >
            Cancelar
          </button>
          <button 
            className={showEarlyCheckoutWarning ? styles.warningButton : styles.confirmButton} 
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin /> Procesando...
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faSignOutAlt} /> 
                {showEarlyCheckoutWarning ? 'Forzar Check-Out' : 'Confirmar Check-Out'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}