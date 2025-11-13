import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faPen,
  faBan,
  faCheck,
  faSpinner,
  faCheckCircle,
  faExclamationTriangle
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import AddEmployeeModal from './AddEmployeeModal';
import EditEmployeeModal from './EditEmployeeModal';
import styles from '@/styles/employees.module.css';

export default function EmployeesPage() {
  // Estado
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [notification, setNotification] = useState({ message: '', type: '' });
  
  // Context y Router
  const { user } = useAuth();
  const router = useRouter();

  // Verificar si el usuario es administrador
  useEffect(() => {
    if (user && user.IDRol !== 1) {
      router.push('/dashboard');
    }
  }, [user, router]);

  // Obtener datos de empleados
  useEffect(() => {
    fetchEmployees();
  }, []);

  // Función para obtener empleados
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/employees');
      const data = await response.json();
      
      if (response.ok) {
        setEmployees(data.employees);
      } else {
        showNotification(data.message || 'Error al obtener empleados', 'error');
      }
    } catch (err) {
      showNotification('Error de conexión', 'error');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Mostrar notificación
  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification({ message: '', type: '' }), 3000);
  };

  // Agregar nuevo empleado
  const handleAddEmployee = async (formData) => {
    try {
      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      
      if (response.ok) {
        // Asegurarse de que data.employee tiene la estructura correcta
        if (data.employee) {
          setEmployees([...employees, data.employee]);
          setIsAddModalOpen(false);
          showNotification('Empleado agregado exitosamente');
        } else {
          console.error('Unexpected API response:', data);
          showNotification('El empleado fue agregado pero el formato de respuesta fue inesperado', 'error');
        }
      } else {
        showNotification(data.message || 'Error al agregar empleado', 'error');
      }
    } catch (err) {
      showNotification('Error de conexión', 'error');
      console.error(err);
    }
  };

  // Actualizar empleado existente
  const handleUpdateEmployee = async (editFormData) => {
    try {
      const response = await fetch(`/api/employees?id=${editFormData.IDEmpleado}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      const data = await response.json();
      
      if (response.ok) {
        // Obtener nombre del rol
        const roleName = editFormData.IDRol === 1 ? 'Administrador' : 'Recepcionista';
        
        // Actualizar estado
        setEmployees(employees.map(emp => 
          emp.IDEmpleado === editFormData.IDEmpleado 
            ? { ...emp, ...editFormData, nombreRol: roleName } 
            : emp
        ));
        
        setIsEditModalOpen(false);
        showNotification('Empleado actualizado exitosamente');
        return data;
      } else {
        showNotification(data.message || 'Error al actualizar empleado', 'error');
        throw new Error(data.message || 'Error al actualizar empleado');
      }
    } catch (err) {
      showNotification('Error de conexión', 'error');
      console.error(err);
      throw err;
    }
  };

  // Cambiar estado del empleado (activar/desactivar)
  const handleToggleEmployeeStatus = async (employee) => {
    // No permitir desactivar administradores
    if (employee.IDRol === 1) {
      showNotification('No se puede desactivar un administrador', 'error');
      return;
    }

    const newStatus = !employee.estado;
    try {
      const response = await fetch('/api/employees', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: employee.IDUsuario, status: newStatus })
      });
      const data = await response.json();
      
      if (response.ok) {
        setEmployees(employees.map(emp => 
          emp.IDUsuario === employee.IDUsuario ? { ...emp, estado: newStatus } : emp
        ));
        showNotification(`Empleado ${newStatus ? 'habilitado' : 'deshabilitado'} exitosamente`);
      } else {
        showNotification(data.message || 'Error al cambiar el estado del empleado', 'error');
      }
    } catch (err) {
      showNotification('Error de conexión', 'error');
      console.error(err);
    }
  };

  // Gestión del modal de edición
  const openEditModal = (employee) => {
    setCurrentEmployee(employee);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setCurrentEmployee(null);
  };

  // Renderizar el estado del empleado con estilos
  const renderStatus = (status) => {
    const statusValue = status ? 'Activo' : 'Inactivo';
    const statusClass = status ? styles.active : styles.inactive;

    return (
      <span className={`${styles.statusTag} ${statusClass}`}>
        {statusValue}
      </span>
    );
  };

  // Renderizar notificación
  const renderNotification = () => {
    if (!notification.message) return null;
    
    const isError = notification.type === 'error';
    const notificationClass = isError ? styles.errorMessage : styles.successMessage;
    const icon = isError ? faExclamationTriangle : faCheckCircle;
    
    return (
      <div className={notificationClass}>
        <FontAwesomeIcon icon={icon} /> {notification.message}
      </div>
    );
  };

  // Si no hay usuario autenticado o está cargando
  if (!user) {
    return <div className={styles.loading}>Cargando...</div>;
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
          <h1 className={styles.title}>Gestión de Empleados</h1>
          <button className={styles.addButton} onClick={() => setIsAddModalOpen(true)}>
            <FontAwesomeIcon icon={faPlus} /> Agregar Empleado
          </button>
        </div>
        
        {renderNotification()}
        
        {loading ? (
          <div className={styles.loadingSpinner}>
            <FontAwesomeIcon icon={faSpinner} spin />
            <span>Cargando...</span>
          </div>
        ) : (
          <table className={styles.table}>
            <thead className={styles.tableHeader}>
              <tr>
                <th>Nombre</th>
                <th>Apellido</th>
                <th>Teléfono</th>
                <th>Correo</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {employees.length > 0 ? (
                employees.map((employee) => (
                  <tr key={employee.IDEmpleado} className={styles.tableRow}>
                    <td>{employee.nombre}</td>
                    <td>{employee.apellido}</td>
                    <td>{employee.telefono}</td>
                    <td>{employee.email}</td>
                    <td>{employee.nombreRol}</td>
                    <td>{renderStatus(employee.estado)}</td>
                    <td>
                      <div className={styles.actionButtons}>
                        <button 
                          className={styles.editButton} 
                          title="Editar" 
                          onClick={() => openEditModal(employee)}
                        >
                          <FontAwesomeIcon icon={faPen} />
                        </button>
                        <button
                          className={styles.toggleButton}
                          title={employee.estado ? 'Deshabilitar' : 'Habilitar'}
                          onClick={() => handleToggleEmployeeStatus(employee)}
                          disabled={employee.IDRol === 1}
                        >
                          <FontAwesomeIcon icon={employee.estado ? faBan : faCheck} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className={styles.emptyState}>
                    No se encontraron empleados
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modales */}
      <AddEmployeeModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSubmit={handleAddEmployee} 
      />
      
      {currentEmployee && (
        <EditEmployeeModal 
          isOpen={isEditModalOpen} 
          onClose={closeEditModal}
          onSubmit={handleUpdateEmployee}
          employeeData={currentEmployee}
        />
      )}
    </div>
  );
}