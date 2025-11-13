import { useEffect, useState } from 'react'; 
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'; 
import { 
  faTimes, 
  faUser, 
  faUserTag, 
  faPhone, 
  faEnvelope, 
  faUserCog,
  faLock,
  faCheck,
  faTimesCircle,
  faArrowLeft,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons'; 
import styles from '@/styles/employees.module.css';  

export default function EditEmployeeModal({ isOpen, onClose, onSubmit, employeeData }) {   
  const [editFormData, setEditFormData] = useState({     
    IDEmpleado: null,     
    nombre: '',     
    apellido: '',     
    telefono: '',     
    email: '',     
    IDRol: '',
    clave: '',
    confirmarClave: '',
    estado: true   
  });

  const [passwordMatch, setPasswordMatch] = useState(true);
  const [changePassword, setChangePassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
      
  // Actualizar el formulario cuando cambian los datos del empleado   
  useEffect(() => {     
    if (employeeData) {       
      setEditFormData({         
        IDEmpleado: employeeData.IDEmpleado,         
        nombre: employeeData.nombre,         
        apellido: employeeData.apellido,         
        telefono: employeeData.telefono,         
        email: employeeData.email,         
        IDRol: employeeData.IDRol,
        clave: '',
        confirmarClave: '',
        estado: employeeData.estado,
        IDUsuario: employeeData.IDUsuario // Asegurarnos de incluir el IDUsuario
      });
      setChangePassword(false);
      setSuccessMessage('');
      setErrorMessage('');
    }   
  }, [employeeData]);    
    
  // Manejar cambios en el formulario   
  const handleEditInputChange = (e) => {     
    const { name, value } = e.target;     
    setEditFormData({       
      ...editFormData,       
      [name]: value     
    });

    // Validar si las contraseñas coinciden cuando cambia alguna de ellas
    if (name === 'clave' || name === 'confirmarClave') {
      if (name === 'clave') {
        setPasswordMatch(value === editFormData.confirmarClave || editFormData.confirmarClave === '');
      } else {
        setPasswordMatch(value === editFormData.clave);
      }
    }
  };    
    
  // Enviar datos del formulario   
  const handleEditSubmit = async (e) => {     
    e.preventDefault();

    // Verificar que las contraseñas coinciden si se está cambiando la contraseña
    if (changePassword && editFormData.clave !== editFormData.confirmarClave) {
      setPasswordMatch(false);
      setErrorMessage('Las contraseñas no coinciden');
      return;
    }

    try {
      // Asegúrate de que IDRol se envía como número
      const formDataToSubmit = {
        ...editFormData,
        IDRol: parseInt(editFormData.IDRol, 10)
      };

      await onSubmit(formDataToSubmit);
      
      // Mostrar mensaje de éxito
      setSuccessMessage('Empleado actualizado correctamente');
      setErrorMessage('');
      
      // Ocultar el mensaje después de 3 segundos
      setTimeout(() => {
        setSuccessMessage('');
        onClose();
      }, 3000);
    } catch (error) {
      console.error('Error al actualizar empleado:', error);
      setErrorMessage(error.message || 'Error al actualizar empleado');
    }
  };

  const toggleChangePassword = () => {
    setChangePassword(!changePassword);
    if (!changePassword) {
      setEditFormData({
        ...editFormData,
        clave: '',
        confirmarClave: ''
      });
    }
    setErrorMessage('');
  };
      
  if (!isOpen) return null;    
    
  return (     
    <div className={styles.modalOverlay}>       
      <div className={styles.modal}>         
        <div className={styles.modalHeader}>           
          <h2>Editar Empleado</h2>           
          <button onClick={onClose} className={styles.closeButton}>             
            <FontAwesomeIcon icon={faTimes} />           
          </button>         
        </div>         
        <form onSubmit={handleEditSubmit} className={styles.form}>
          {/* Mensajes de éxito y error */}
          {successMessage && (
            <div className={styles.successMessage}>
              <FontAwesomeIcon icon={faCheckCircle} /> {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className={styles.errorMessage}>
              <FontAwesomeIcon icon={faTimesCircle} /> {errorMessage}
            </div>
          )}

          {/* Primera fila: Nombre y Apellido */}
          <div className={styles.formRow}>
            <div className={styles.formGroup}>             
              <label>
                <FontAwesomeIcon icon={faUser} /> Nombre:
              </label>
              <FontAwesomeIcon icon={faUser} className={styles.inputIcon} />
              <input               
                type="text"               
                name="nombre"               
                value={editFormData.nombre}               
                onChange={handleEditInputChange}               
                required             
              />           
            </div>
            <div className={styles.formGroup}>             
              <label>
                <FontAwesomeIcon icon={faUserTag} /> Apellido:
              </label>
              <FontAwesomeIcon icon={faUserTag} className={styles.inputIcon} />
              <input               
                type="text"               
                name="apellido"               
                value={editFormData.apellido}               
                onChange={handleEditInputChange}               
                required             
              />           
            </div>
          </div>
          
          {/* Segunda fila: Teléfono y Email */}
          <div className={styles.formRow}>
            <div className={styles.formGroup}>             
              <label>
                <FontAwesomeIcon icon={faPhone} /> Teléfono:
              </label>
              <FontAwesomeIcon icon={faPhone} className={styles.inputIcon} />
              <input               
                type="text"               
                name="telefono"               
                value={editFormData.telefono}               
                onChange={handleEditInputChange}               
                required             
              />           
            </div>
            <div className={styles.formGroup}>             
              <label>
                <FontAwesomeIcon icon={faEnvelope} /> Email:
              </label>
              <FontAwesomeIcon icon={faEnvelope} className={styles.inputIcon} />
              <input               
                type="email"               
                name="email"               
                value={editFormData.email}               
                onChange={handleEditInputChange}               
                required             
              />           
            </div>
          </div>
          
          {/* Tercera fila: Rol */}
          <div className={styles.formRow}>  
            <div className={styles.formGroup}>             
              <label>
                <FontAwesomeIcon icon={faUserCog} /> Rol:
              </label>
              <FontAwesomeIcon icon={faUserCog} className={styles.inputIcon} />
              <select               
                name="IDRol"               
                value={editFormData.IDRol}               
                onChange={handleEditInputChange}               
                required             
              >               
                <option value={2}>Recepcionista</option>               
                <option value={1}>Administrador</option>             
              </select>           
            </div>
            <div className={styles.formGroup}></div> {/* Espacio vacío para mantener el balance */}
          </div>

          {/* Toggle para cambiar contraseña */}
          <button 
            type="button" 
            onClick={toggleChangePassword}
            className={styles.changePasswordButton}
          >
            <FontAwesomeIcon icon={faLock} />
            {changePassword ? 'Dejar en blanco para mantener la actual' : 'Cambiar contraseña'}
          </button>

          {/* Campos de contraseña condicionales */}
          {changePassword && (
            <div className={styles.formRow}>
              <div className={styles.formGroup}>             
                <label>
                  <FontAwesomeIcon icon={faLock} /> Nueva Contraseña:
                </label>
                <FontAwesomeIcon icon={faLock} className={styles.inputIcon} />
                <input               
                  type="password"               
                  name="clave"               
                  value={editFormData.clave}               
                  onChange={handleEditInputChange}
                  placeholder="Dejar en blanco para mantener la actual"            
                />
                <div className={styles.passwordHint}>Mínimo 8 caracteres, debe incluir letras y números</div>
              </div>
              <div className={styles.formGroup}>             
                <label>
                  <FontAwesomeIcon icon={faLock} /> Confirmar Contraseña:
                </label>
                <FontAwesomeIcon icon={faLock} className={styles.inputIcon} />
                <input               
                  type="password"               
                  name="confirmarClave"               
                  value={editFormData.confirmarClave}               
                  onChange={handleEditInputChange}
                  placeholder="Confirmar nueva contraseña"
                  style={!passwordMatch && editFormData.confirmarClave ? {borderColor: 'var(--status-inactive)'} : {}}             
                />
                {!passwordMatch && editFormData.confirmarClave && (
                  <div style={{color: 'var(--status-inactive)', fontSize: '0.75rem', marginTop: '0.25rem'}}>
                    <FontAwesomeIcon icon={faTimesCircle} /> Las contraseñas no coinciden
                  </div>
                )}
              </div>
            </div>
          )}
                    
          <div className={styles.formActions}>             
            <button type="button" onClick={onClose} className={styles.cancelButton}>               
              <FontAwesomeIcon icon={faArrowLeft} /> Volver             
            </button>             
            <button type="submit" className={styles.submitButton}>
              <FontAwesomeIcon icon={faCheck} /> Actualizar Empleado
            </button>           
          </div>         
        </form>       
      </div>     
    </div>   
  ); 
}