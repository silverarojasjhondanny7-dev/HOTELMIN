import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTimes,
  faBox,
  faDollarSign,
  faHashtag,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/employees.module.css';

const initialFormData = {
  nomProducto: '',
  precio: '',
  cantidad: ''
};

export default function AddProductModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validaciones
    if (!formData.nomProducto.trim()) {
      setError('El nombre del producto es obligatorio');
      return;
    }

    if (!formData.precio || formData.precio <= 0) {
      setError('El precio debe ser mayor a 0');
      return;
    }

    if (!formData.cantidad || formData.cantidad < 0) {
      setError('La cantidad no puede ser negativa');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onSubmit({
        nomProducto: formData.nomProducto.trim(),
        precio: parseFloat(formData.precio),
        cantidad: parseInt(formData.cantidad)
      });
      setFormData(initialFormData);
    } catch (err) {
      setError('Error al agregar producto. Por favor intente nuevamente.');
      console.error('Error submitting form:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>Agregar Producto</h2>
          <button onClick={onClose} disabled={isSubmitting}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
        
        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Form Rows */}
          <div className={styles.formRow}>
            <FormGroup
              icon={faBox}
              label="Nombre del Producto:"
              type="text"
              name="nomProducto"
              value={formData.nomProducto}
              onChange={handleInputChange}
              required
            />
            <FormGroup
              icon={faDollarSign}
              label="Precio:"
              type="number"
              name="precio"
              value={formData.precio}
              onChange={handleInputChange}
              step="0.01"
              min="0"
              required
            />
          </div>

          <div className={styles.formRow}>
            <FormGroup
              icon={faHashtag}
              label="Cantidad:"
              type="number"
              name="cantidad"
              value={formData.cantidad}
              onChange={handleInputChange}
              min="0"
              required
            />
          </div>

          <div className={styles.formActions}>
            <button type="button" onClick={onClose} disabled={isSubmitting}>
              <FontAwesomeIcon icon={faTimes} /> Cancelar
            </button>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Procesando...' : (
                <>
                  <FontAwesomeIcon icon={faCheck} /> Agregar
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Componente auxiliar para grupos de formulario
function FormGroup({ icon, label, hint, ...inputProps }) {
  return (
    <div className={styles.formGroup}>
      <label>
        <FontAwesomeIcon icon={icon} /> {label}
      </label>
      <FontAwesomeIcon icon={icon} className={styles.inputIcon} />
      <input {...inputProps} />
      {hint && <div className={styles.passwordHint}>{hint}</div>}
    </div>
  );
}