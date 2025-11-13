import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faShoppingCart,
  faPlus,
  faMinus,
  faTrash,
  faCheck,
  faSpinner,
  faCheckCircle,
  faExclamationTriangle,
  faDollarSign
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import styles from '@/styles/venta.module.css';

export default function SalesPage() {
  // Estado
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [notification, setNotification] = useState({ message: '', type: '' });
  
  // Context y Router
  const { user } = useAuth();
  const router = useRouter();

  // Obtener productos disponibles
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
        // Solo productos con stock disponible
        setProducts(data.products.filter(product => product.cantidad > 0));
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

  // Agregar producto al carrito
  const addToCart = (product) => {
    const existingItem = cart.find(item => item.IDProducto === product.IDProducto);
    
    if (existingItem) {
      if (existingItem.cantidad < product.cantidad) {
        setCart(cart.map(item =>
          item.IDProducto === product.IDProducto
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        ));
      } else {
        showNotification('No hay suficiente stock disponible', 'error');
      }
    } else {
      setCart([...cart, { ...product, cantidad: 1 }]);
    }
  };

  // Actualizar cantidad en el carrito
  const updateCartQuantity = (productId, newQuantity) => {
    const product = products.find(p => p.IDProducto === productId);
    
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else if (newQuantity <= product.cantidad) {
      setCart(cart.map(item =>
        item.IDProducto === productId
          ? { ...item, cantidad: newQuantity }
          : item
      ));
    } else {
      showNotification('No hay suficiente stock disponible', 'error');
    }
  };

  // Remover producto del carrito
  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.IDProducto !== productId));
  };

  // Calcular total
  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.precio * item.cantidad), 0);
  };

  // Procesar venta
  const processSale = async () => {
    if (cart.length === 0) {
      showNotification('El carrito está vacío', 'error');
      return;
    }

    setProcessing(true);
    
    try {
      const response = await fetch('/api/venta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart,
          IDUsuario: user.IDUsuario
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        showNotification('Venta procesada exitosamente');
        setCart([]);
        fetchProducts(); // Actualizar stock
      } else {
        showNotification(data.message || 'Error al procesar la venta', 'error');
      }
    } catch (err) {
      showNotification('Error de conexión', 'error');
      console.error(err);
    } finally {
      setProcessing(false);
    }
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

  if (!user) {
    return <div className={styles.loading}>Cargando...</div>;
  }

  return (
    <div>
      <Dashboard />
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Venta de Productos</h1>
        </div>
        
        {renderNotification()}
        
        <div style={{ display: 'flex', gap: '20px' }}>
          {/* Lista de productos */}
          <div style={{ flex: 2 }}>
            <h2>Productos Disponibles</h2>
            {loading ? (
              <div className={styles.loadingSpinner}>
                <FontAwesomeIcon icon={faSpinner} spin />
                <span>Cargando...</span>
              </div>
            ) : (
              <div className={styles.productGrid}>
                {products.map((product) => (
                  <div key={product.IDProducto} className={styles.productCard}>
                    <h3>{product.nomProducto}</h3>
                    <p className={styles.price}>{formatPrice(product.precio)}</p>
                    <p className={styles.stock}>Stock: {product.cantidad}</p>
                    <button 
                      className={styles.addToCartBtn}
                      onClick={() => addToCart(product)}
                    >
                      <FontAwesomeIcon icon={faPlus} /> Agregar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Carrito */}
          <div style={{ flex: 1 }}>
            <h2>Carrito de Compras</h2>
            <div className={styles.cart}>
              {cart.length === 0 ? (
                <p>El carrito está vacío</p>
              ) : (
                <>
                  {cart.map((item) => (
                    <div key={item.IDProducto} className={styles.cartItem}>
                      <h4>{item.nomProducto}</h4>
                      <p>{formatPrice(item.precio)}</p>
                      <div className={styles.quantityControls}>
                        <button 
                          onClick={() => updateCartQuantity(item.IDProducto, item.cantidad - 1)}
                        >
                          <FontAwesomeIcon icon={faMinus} />
                        </button>
                        <span>{item.cantidad}</span>
                        <button 
                          onClick={() => updateCartQuantity(item.IDProducto, item.cantidad + 1)}
                        >
                          <FontAwesomeIcon icon={faPlus} />
                        </button>
                        <button 
                          onClick={() => removeFromCart(item.IDProducto)}
                          className={styles.removeBtn}
                        >
                          <FontAwesomeIcon icon={faTrash} />
                        </button>
                      </div>
                      <p className={styles.itemTotal}>
                        {formatPrice(item.precio * item.cantidad)}
                      </p>
                    </div>
                  ))}
                  <div className={styles.cartTotal}>
                    <h3>Total: {formatPrice(calculateTotal())}</h3>
                    <button 
                      className={styles.processBtn}
                      onClick={processSale}
                      disabled={processing}
                    >
                      {processing ? (
                        <>
                          <FontAwesomeIcon icon={faSpinner} spin /> Procesando...
                        </>
                      ) : (
                        <>
                          <FontAwesomeIcon icon={faShoppingCart} /> Procesar Venta
                        </>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}