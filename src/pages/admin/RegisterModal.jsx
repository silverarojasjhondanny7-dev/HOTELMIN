import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faTimes, 
  faSpinner, 
  faUserPlus, 
  faExclamationCircle,
  faIdCard,
  faUser,
  faUserTag,
  faMapMarkerAlt,
  faPassport,
  faMoneyBillWave,
  faSearch,
  faCalendarAlt
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/checkIn.module.css';

export default function GuestRegistrationModal({ isOpen, onClose, room, onSubmit }) {
  const [formData, setFormData] = useState({
    tipoDocumento: 'DNI',
    IDHuesped: '',
    nombres: '',
    apellidos: '',
    procedencia: '',
    fechaSalida: getTodayDate() 
  });
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState(null);
  const [searchError, setSearchError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [pagoInfo, setPagoInfo] = useState(null);
  const [duracionEstancia, setDuracionEstancia] = useState(1);
  const [montoTotal, setMontoTotal] = useState(room?.Precio || 0);

  function getTodayDate() {
    return new Date().toISOString().split('T')[0];
  }

  // Calcular la duración de la estancia y el monto total cuando cambia la fecha de salida
  const calcularEstancia = (fechaSalida) => {
    const fechaEntrada = new Date().toLocaleDateString('en-CA'); // Formato YYYY-MM-DD
    const fechaSal = new Date(fechaSalida);
    
    // Calcular diferencia en días
    const dias = Math.ceil((fechaSal - new Date(fechaEntrada)) / (1000 * 3600 * 24));
    
    if (dias >= 0) {
      // Usar al menos 1 día, incluso si es el mismo día
      const diasAFacturar = Math.max(1, dias);
      setDuracionEstancia(diasAFacturar);
      setMontoTotal(diasAFacturar * room.Precio);
    } else {
      // Si la fecha es anterior a la actual, mantener 1 día como mínimo
      setDuracionEstancia(1);
      setMontoTotal(room.Precio);
    }
  };

  if (!isOpen) return null;

  const validateForm = () => {
    const errors = {};
    
    if (!formData.IDHuesped) {
      errors.IDHuesped = 'El número de documento es obligatorio';
    } else if (formData.tipoDocumento === 'DNI' && (formData.IDHuesped.length !== 8 || !/^\d+$/.test(formData.IDHuesped))) {
      errors.IDHuesped = 'El DNI debe tener 8 dígitos numéricos';
    }
    
    if (!formData.nombres) {
      errors.nombres = 'Los nombres son obligatorios';
    }
    
    if (!formData.apellidos) {
      errors.apellidos = 'Los apellidos son obligatorios';
    }
    
    if (!formData.procedencia) {
      errors.procedencia = 'La procedencia es obligatoria';
    }
    
    if (!formData.fechaSalida) {
      errors.fechaSalida = 'La fecha de salida es obligatoria';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }

    if (name === 'IDHuesped') {
      setSearchError(null);
    }

    // Si cambia la fecha de salida, recalcular la duración y el monto
    if (name === 'fechaSalida') {
      calcularEstancia(value);
    }
  };

  const searchByDNI = async () => {
    if (!formData.IDHuesped) {
      setSearchError('Ingrese un número de DNI');
      return;
    }
    
    if (formData.tipoDocumento !== 'DNI') {
      setSearchError('Esta función solo está disponible para DNI');
      return;
    }
    
    if (formData.IDHuesped.length !== 8 || !/^\d+$/.test(formData.IDHuesped)) {
      setSearchError('El DNI debe tener 8 dígitos numéricos');
      return;
    }
    
    try {
      setSearching(true);
      setSearchError(null);
      
      const response = await fetch('/api/searchDNI', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ dni: formData.IDHuesped })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al buscar datos del DNI');
      }
      
      const data = await response.json();
      
      if (data.success && data.data) {
        setFormData(prev => ({
          ...prev,
          nombres: data.data.nombres || '',
          apellidos: `${data.data.apellido_paterno || ''} ${data.data.apellido_materno || ''}`.trim()
        }));
      } else {
        setSearchError(data.message || 'No se encontraron datos para este DNI');
      }
    } catch (err) {
      console.error('Error searching DNI:', err);
      setSearchError(err.message || 'Error al buscar datos del DNI');
    } finally {
      setSearching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const result = await onSubmit({
        ...formData,
        roomId: room.IDHabitacion,
        duracionEstancia: duracionEstancia,
        montoTotal: montoTotal
      });
      
      if (result && result.pago) {
        setPagoInfo(result.pago);
        setRegistrationSuccess(true);
      } else {
        onClose();
      }
    } catch (err) {
      console.error('Error registering guest:', err);
      setError(err.message || 'Error al registrar huésped');
    } finally {
      setLoading(false);
    }
  };

  if (registrationSuccess && pagoInfo) {
    return (
      <div className={styles.modalOverlay}>
        <div className={styles.modal}>
          <div className={styles.modalHeader}>
            <h2>Registro Completado</h2>
            <button className={styles.closeButton} onClick={onClose}>
              <FontAwesomeIcon icon={faTimes} />
            </button>
          </div>
          
          <div className={styles.modalBody}>
            <div className={styles.successMessage}>
              <p className={styles.successIcon}>✅</p>
              <p><strong>Huésped registrado correctamente</strong></p>
              <p>Se ha registrado automáticamente el pago inicial:</p>
              <div className={styles.pagoInfo}>
                <p><FontAwesomeIcon icon={faMoneyBillWave} /> <strong>Monto:</strong> S/. {pagoInfo.montoPago}</p>
                <p><strong>Fecha:</strong> {new Date(pagoInfo.fechaPago).toLocaleString()}</p>
                <p><strong>ID Pago:</strong> {pagoInfo.IDPago}</p>
                <p><strong>Duración de estancia:</strong> {duracionEstancia} {duracionEstancia === 1 ? 'día' : 'días'}</p>
              </div>
              <p>La habitación {room.NumeroHabitacion} ahora está ocupada.</p>
            </div>
            
            <div className={styles.formActions}>
              <button type="button" className={styles.submitButton} onClick={onClose}>
                <FontAwesomeIcon icon={faTimes} /> Cerrar
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <h2>Registrar Huésped</h2>
          <button className={styles.closeButton} onClick={onClose} disabled={loading}>
            <FontAwesomeIcon icon={faTimes} />
          </button>
        </div>
        
        <div className={styles.modalBody}>
          <div className={styles.roomInfo}>
            <p><strong>Habitación:</strong> {room.NumeroHabitacion}</p>
            <p><strong>Tipo:</strong> {room.NombreTipo}</p>
            <p><strong>Precio por día:</strong> S/. {room.Precio}</p>
          </div>
          
          {error && (
            <div className={styles.errorMessage}>
              <FontAwesomeIcon icon={faExclamationCircle} /> {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>
                  <FontAwesomeIcon icon={faPassport} /> Tipo de Documento:
                </label>
                <FontAwesomeIcon icon={faPassport} className={styles.inputIcon} />
                <select
                  id="tipoDocumento"
                  name="tipoDocumento"
                  value={formData.tipoDocumento}
                  onChange={handleChange}
                  disabled={loading}
                >
                  <option value="DNI">DNI</option>
                  <option value="CE">Carnet de Extranjería</option>
                  <option value="Pasaporte">Pasaporte</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>
              
              <div className={`${styles.formGroup}`}>
                <label>
                  <FontAwesomeIcon icon={faIdCard} /> Número de Documento:
                </label>
                <div className={styles.documentInputWrapper}>
                  <FontAwesomeIcon icon={faIdCard} className={styles.inputIcon} />
                  <input
                    type="text"
                    id="IDHuesped"
                    name="IDHuesped"
                    value={formData.IDHuesped}
                    onChange={handleChange}
                    maxLength={13}
                    disabled={loading || searching}
                    style={validationErrors.IDHuesped || searchError ? { borderColor: 'var(--status-inactive)' } : {}}
                  />
                  <button 
                    type="button" 
                    className={styles.searchButton}
                    onClick={searchByDNI}
                    disabled={loading || searching || formData.tipoDocumento !== 'DNI'}
                  >
                    {searching ? (
                      <FontAwesomeIcon icon={faSpinner} spin />
                    ) : (
                      <FontAwesomeIcon icon={faSearch} />
                    )}
                  </button>
                </div>
                {validationErrors.IDHuesped && <span className={styles.errorText}>{validationErrors.IDHuesped}</span>}
                {searchError && <span className={styles.errorText}>{searchError}</span>}
              </div>
            </div>
            
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>
                  <FontAwesomeIcon icon={faUser} /> Nombres:
                </label>
                <FontAwesomeIcon icon={faUser} className={styles.inputIcon} />
                <input
                  type="text"
                  id="nombres"
                  name="nombres"
                  value={formData.nombres}
                  onChange={handleChange}
                  disabled={loading}
                  style={validationErrors.nombres ? { borderColor: 'var(--status-inactive)' } : {}}
                />
                {validationErrors.nombres && <span className={styles.errorText}>{validationErrors.nombres}</span>}
              </div>
              
              <div className={styles.formGroup}>
                <label>
                  <FontAwesomeIcon icon={faUserTag} /> Apellidos:
                </label>
                <FontAwesomeIcon icon={faUserTag} className={styles.inputIcon} />
                <input
                  type="text"
                  id="apellidos"
                  name="apellidos"
                  value={formData.apellidos}
                  onChange={handleChange}
                  disabled={loading}
                  style={validationErrors.apellidos ? { borderColor: 'var(--status-inactive)' } : {}}
                />
                {validationErrors.apellidos && <span className={styles.errorText}>{validationErrors.apellidos}</span>}
              </div>
            </div>
            
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>
                  <FontAwesomeIcon icon={faMapMarkerAlt} /> Procedencia:
                </label>
                <FontAwesomeIcon icon={faMapMarkerAlt} className={styles.inputIcon} />
                <input
                  type="text"
                  id="procedencia"
                  name="procedencia"
                  placeholder="Ciudad, Departamento o País"
                  value={formData.procedencia}
                  onChange={handleChange}
                  disabled={loading}
                  style={validationErrors.procedencia ? { borderColor: 'var(--status-inactive)' } : {}}
                />
                {validationErrors.procedencia && <span className={styles.errorText}>{validationErrors.procedencia}</span>}
              </div>
              
              <div className={styles.formGroup}>
                <label>
                  <FontAwesomeIcon icon={faCalendarAlt} /> Fecha de Salida:
                </label>
                <FontAwesomeIcon icon={faCalendarAlt} className={styles.inputIcon} />
                <input
                  type="date"
                  id="fechaSalida"
                  name="fechaSalida"
                  value={formData.fechaSalida}
                  onChange={handleChange}
                  min={getTodayDate()}
                  disabled={loading}
                  style={validationErrors.fechaSalida ? { borderColor: 'var(--status-inactive)' } : {}}
                />
                {validationErrors.fechaSalida && <span className={styles.errorText}>{validationErrors.fechaSalida}</span>}
              </div>
            </div>
            
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <div className={styles.pagoInfoDisplay}>
                  <FontAwesomeIcon icon={faMoneyBillWave} /> Duración de estancia: <strong>{duracionEstancia} {duracionEstancia === 1 ? 'día' : 'días'}</strong>
                </div>
              </div>
              <div className={styles.formGroup}>
                <div className={styles.pagoInfoDisplay}>
                  <FontAwesomeIcon icon={faMoneyBillWave} /> Se registrará un pago inicial de <strong>S/. {montoTotal}</strong>
                </div>
              </div>
            </div>
            
            <div className={styles.formActions}>
              <button type="button" className={styles.cancelButton} onClick={onClose} disabled={loading}>
                <FontAwesomeIcon icon={faTimes} /> Cancelar
              </button>
              <button type="submit" className={styles.submitButton} disabled={loading}>
                {loading ? (
                  <>
                    <FontAwesomeIcon icon={faSpinner} spin /> Procesando...
                  </>
                ) : (
                  <>
                    <FontAwesomeIcon icon={faUserPlus} /> Registrar Huésped
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}