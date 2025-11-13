import { useState, useEffect } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTimes,
  faBox,
  faDollarSign,
  faHashtag,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/employees.module.css';

export default function EditProductModal({ isOpen, onClose, onSubmit, productData }) {
  const [formData, setFormData] = useState({
    IDProducto: '',
    nomProducto: '',
    precio: '',
    cantidad: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Efecto para cargar los datos del producto cuando se abre el modal
  useEffect(() => {
    if (isOpen && productData) {
      setFormData({
        IDProducto: productData.IDProducto || '',
        nomProducto: productData.nomProducto || '',
        precio: productData.precio || '',
        cantidad: productData.cantidad || ''
      });
      setError(null);
    }
  }, [isOpen, productData]);

  // Limpiar formulario al cerrar
  useEffect(() => {
    if (!isOpen) {
      setError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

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
        IDProducto: formData.IDProducto,
        nomProducto: formData.nomProducto.trim(),
        precio: parseFloat(formData.precio),
        cantidad: parseInt(formData.cantidad)
      });
      // El modal se cierra desde el componente padre tras éxito
    } catch (err) {
      setError('Error al actualizar producto. Por favor intente nuevamente.');
      console.error('Error submitting form:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>Editar Producto</h2>
          <button onClick={handleClose} disabled={isSubmitting}>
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
            <button type="button" onClick={handleClose} disabled={isSubmitting}>
              <FontAwesomeIcon icon={faTimes} /> Cancelar
            </button>
            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Actualizando...' : (
                <>
                  <FontAwesomeIcon icon={faCheck} /> Actualizar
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