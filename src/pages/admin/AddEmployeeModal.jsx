import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTimes,
  faUser,
  faUserTag,
  faPhone,
  faEnvelope,
  faIdCard,
  faLock,
  faUserCog,
  faCheck,
  faTimes as faTimesCircle
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/employees.module.css';

const initialFormData = {
  nombre: '',
  apellido: '',
  telefono: '',
  email: '',
  usuario: '',
  clave: '',
  confirmarClave: '',
  IDRol: 2
};

export default function AddEmployeeModal({ isOpen, onClose, onSubmit }) {
  const [formData, setFormData] = useState(initialFormData);
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (name === 'clave' || name === 'confirmarClave') {
      setPasswordMatch(
        name === 'clave' 
          ? value === formData.confirmarClave || formData.confirmarClave === ''
          : value === formData.clave
      );
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.clave !== formData.confirmarClave) {
      setPasswordMatch(false);
      return;
    }

    setIsSubmitting(true);
    
    try {
      const { confirmarClave, ...submitData } = formData;
      await onSubmit(submitData);
      setFormData(initialFormData);
      setPasswordMatch(true);
    } catch (err) {
      setError('Error al agregar empleado. Por favor intente nuevamente.');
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
          <h2>Agregar Empleado</h2>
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
              icon={faUser}
              label="Nombre:"
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              required
            />
            <FormGroup
              icon={faUserTag}
              label="Apellido:"
              type="text"
              name="apellido"
              value={formData.apellido}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className={styles.formRow}>
            <FormGroup
              icon={faPhone}
              label="Teléfono:"
              type="text"
              name="telefono"
              value={formData.telefono}
              onChange={handleInputChange}
              required
            />
            <FormGroup
              icon={faEnvelope}
              label="Email:"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className={styles.formRow}>
            <FormGroup
              icon={faIdCard}
              label="Usuario:"
              type="text"
              name="usuario"
              value={formData.usuario}
              onChange={handleInputChange}
              required
            />
            <div className={styles.formGroup}>
              <label>
                <FontAwesomeIcon icon={faUserCog} /> Rol:
              </label>
              <FontAwesomeIcon icon={faUserCog} className={styles.inputIcon} />
              <select
                name="IDRol"
                value={formData.IDRol}
                onChange={handleInputChange}
                required
                disabled={isSubmitting}
              >
                <option value={2}>Recepcionista</option>
                <option value={1}>Administrador</option>
              </select>
            </div>
          </div>

          <div className={styles.formRow}>
            <FormGroup
              icon={faLock}
              label="Contraseña:"
              type="password"
              name="clave"
              value={formData.clave}
              onChange={handleInputChange}
              required
              hint="Mínimo 8 caracteres, debe incluir letras y números"
            />
            <div className={styles.formGroup}>
              <label>
                <FontAwesomeIcon icon={faLock} /> Confirmar Contraseña:
              </label>
              <FontAwesomeIcon icon={faLock} className={styles.inputIcon} />
              <input
                type="password"
                name="confirmarClave"
                value={formData.confirmarClave}
                onChange={handleInputChange}
                style={!passwordMatch && formData.confirmarClave ? { borderColor: 'var(--status-inactive)' } : {}}
                required
                disabled={isSubmitting}
              />
              {!passwordMatch && formData.confirmarClave && (
                <div className={styles.passwordMismatch}>
                  <FontAwesomeIcon icon={faTimesCircle} /> Las contraseñas no coinciden
                </div>
              )}
            </div>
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