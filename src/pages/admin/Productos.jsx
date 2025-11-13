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
import AddProductModal from './AddProductModal';
import EditProductModal from './EditProductModal';
import styles from '@/styles/employees.module.css';

export default function ProductsPage() {
  // Estado
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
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

  // Obtener datos de productos
  useEffect(() => {
    fetchProducts();
  }, []);

  // Función para obtener productos
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/products');
      const data = await response.json();
      
      if (response.ok) {
        setProducts(data.products);
      } else {
        showNotification(data.message || 'Error al obtener productos', 'error');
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

  // Agregar nuevo producto
  const handleAddProduct = async (formData) => {
    try {
      const response = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      
      if (response.ok) {
        if (data.product) {
          setProducts([...products, data.product]);
          setIsAddModalOpen(false);
          showNotification('Producto agregado exitosamente');
        } else {
          console.error('Unexpected API response:', data);
          showNotification('El producto fue agregado pero el formato de respuesta fue inesperado', 'error');
        }
      } else {
        showNotification(data.message || 'Error al agregar producto', 'error');
      }
    } catch (err) {
      showNotification('Error de conexión', 'error');
      console.error(err);
    }
  };

  // Actualizar producto existente
  const handleUpdateProduct = async (editFormData) => {
    try {
      const response = await fetch(`/api/products?id=${editFormData.IDProducto}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData)
      });
      const data = await response.json();
      
      if (response.ok) {
        // Actualizar estado
        setProducts(products.map(prod => 
          prod.IDProducto === editFormData.IDProducto 
            ? { ...prod, ...editFormData } 
            : prod
        ));
        
        setIsEditModalOpen(false);
        showNotification('Producto actualizado exitosamente');
        return data;
      } else {
        showNotification(data.message || 'Error al actualizar producto', 'error');
        throw new Error(data.message || 'Error al actualizar producto');
      }
    } catch (err) {
      showNotification('Error de conexión', 'error');
      console.error(err);
      throw err;
    }
  };

  // Cambiar estado del producto (activar/desactivar)
  const handleToggleProductStatus = async (product) => {
    const newStatus = product.cantidad > 0 ? 0 : 1;
    const statusText = newStatus > 0 ? 'activado' : 'desactivado';
    
    try {
      const response = await fetch('/api/products', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          productId: product.IDProducto, 
          cantidad: newStatus 
        })
      });
      const data = await response.json();
      
      if (response.ok) {
        setProducts(products.map(prod => 
          prod.IDProducto === product.IDProducto 
            ? { ...prod, cantidad: newStatus } 
            : prod
        ));
        showNotification(`Producto ${statusText} exitosamente`);
      } else {
        showNotification(data.message || 'Error al cambiar el estado del producto', 'error');
      }
    } catch (err) {
      showNotification('Error de conexión', 'error');
      console.error(err);
    }
  };

  // Gestión del modal de edición
  const openEditModal = (product) => {
    setCurrentProduct(product);
    setIsEditModalOpen(true);
  };

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setCurrentProduct(null);
  };

  // Renderizar el estado del producto con estilos
  const renderStatus = (cantidad) => {
    const isActive = cantidad > 0;
    const statusValue = isActive ? 'Disponible' : 'Agotado';
    const statusClass = isActive ? styles.active : styles.inactive;

    return (
      <span className={`${styles.statusTag} ${statusClass}`}>
        {statusValue}
      </span>
    );
  };

  // Formatear precio
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(price);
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
          <h1 className={styles.title}>Gestión de Productos</h1>
          <button className={styles.addButton} onClick={() => setIsAddModalOpen(true)}>
            <FontAwesomeIcon icon={faPlus} /> Agregar Producto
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
                <th>ID</th>
                <th>Nombre</th>
                <th>Precio</th>
                <th>Cantidad</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.length > 0 ? (
                products.map((product) => (
                  <tr key={product.IDProducto} className={styles.tableRow}>
                    <td>{product.IDProducto}</td>
                    <td>{product.nomProducto}</td>
                    <td>{formatPrice(product.precio)}</td>
                    <td>{product.cantidad}</td>
                    <td>{renderStatus(product.cantidad)}</td>
                    <td>
                      <div className={styles.actionButtons}>
                        <button 
                          className={styles.editButton} 
                          title="Editar" 
                          onClick={() => openEditModal(product)}
                        >
                          <FontAwesomeIcon icon={faPen} />
                        </button>
                        <button
                          className={styles.toggleButton}
                          title={product.cantidad > 0 ? 'Desactivar' : 'Activar'}
                          onClick={() => handleToggleProductStatus(product)}
                        >
                          <FontAwesomeIcon icon={product.cantidad > 0 ? faBan : faCheck} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className={styles.emptyState}>
                    No se encontraron productos
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* Modales */}
      <AddProductModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSubmit={handleAddProduct} 
      />
      
      {currentProduct && (
        <EditProductModal 
          isOpen={isEditModalOpen} 
          onClose={closeEditModal}
          onSubmit={handleUpdateProduct}
          productData={currentProduct}
        />
      )}
    </div>
  );
}