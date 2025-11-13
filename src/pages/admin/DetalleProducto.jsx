// pages/DetalleProducto.jsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faSpinner,
  faCheckCircle,
  faExclamationCircle,
  faBox,
  faMoneyBillWave,
  faTag,
  faWarehouse,
  faInfoCircle,
  faTimes,
  faCheckSquare,
  faTimesCircle,
  faSearch,
  faSortAmountDown,
  faSortAmountUp,
  faFilter
} from '@fortawesome/free-solid-svg-icons';
import Dashboard from './Menu';
import styles from '@/styles/productD.module.css';

export default function ProductDetailsPage() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedProductDetails, setSelectedProductDetails] = useState(null);
  const [loadingModal, setLoadingModal] = useState(false);
  
  // Estados para filtros y búsqueda
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all'); // all, available, out_of_stock
  const [sortBy, setSortBy] = useState('name'); // name, price, quantity
  const [sortOrder, setSortOrder] = useState('asc'); // asc, desc

  const { user } = useAuth();
  const router = useRouter();

  // Verificar si el usuario es administrador
  useEffect(() => {
    if (user && user.IDRol !== 1) {
      router.push('/dashboard');
    }
  }, [user, router]);

  // Obtener datos de productos
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch('/api/products');
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Error HTTP: ${response.status}`
        );
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Respuesta no exitosa del servidor');
      }
      
      const productsData = data.products || [];
      setProducts(productsData);
      setFilteredProducts(productsData);
    } catch (err) {
      console.error('Error fetching products:', err);
      setError(err.message || 'Error al obtener los productos');
    } finally {
      setLoading(false);
    }
  };

  // Obtener detalles completos de un producto
  const fetchProductDetails = async (productId) => {
    try {
      setLoadingModal(true);
      
      const response = await fetch(`/api/products?id=${productId}`);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.message || `Error HTTP: ${response.status}`
        );
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Respuesta no exitosa del servidor');
      }
      
      setSelectedProductDetails(data.product);
      setShowModal(true);
    } catch (err) {
      console.error('Error fetching product details:', err);
      setError(err.message || 'Error al obtener los detalles del producto');
    } finally {
      setLoadingModal(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProducts();
    }
  }, [user]);

  // Filtrar y ordenar productos
  useEffect(() => {
    let filtered = [...products];

    // Filtrar por término de búsqueda
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.nomProducto.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filtrar por estado
    if (filterStatus !== 'all') {
      filtered = filtered.filter(product => {
        if (filterStatus === 'available') return product.cantidad > 0;
        if (filterStatus === 'out_of_stock') return product.cantidad === 0;
        return true;
      });
    }

    // Ordenar
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'name':
          aValue = a.nomProducto.toLowerCase();
          bValue = b.nomProducto.toLowerCase();
          break;
        case 'price':
          aValue = parseFloat(a.precio);
          bValue = parseFloat(b.precio);
          break;
        case 'quantity':
          aValue = parseInt(a.cantidad);
          bValue = parseInt(b.cantidad);
          break;
        default:
          aValue = a.nomProducto.toLowerCase();
          bValue = b.nomProducto.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredProducts(filtered);
  }, [products, searchTerm, filterStatus, sortBy, sortOrder]);

  // Manejar clic en un producto
  const handleProductClick = (productId) => {
    fetchProductDetails(productId);
  };

  // Cerrar modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedProductDetails(null);
  };

  // Formatear precio
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-PE', {
      style: 'currency',
      currency: 'PEN'
    }).format(price);
  };

  // Obtener color según estado del producto
  const getStatusColor = (cantidad) => {
    if (cantidad > 10) return styles.highStock;
    if (cantidad > 0) return styles.lowStock;
    return styles.outOfStock;
  };

  // Obtener texto del estado
  const getStatusText = (cantidad) => {
    if (cantidad > 10) return 'Stock Alto';
    if (cantidad > 0) return 'Stock Bajo';
    return 'Agotado';
  };

  // Obtener ícono según estado
  const getStatusIcon = (cantidad) => {
    if (cantidad > 0) return faCheckSquare;
    return faTimesCircle;
  };

  // Limpiar filtros
  const clearFilters = () => {
    setSearchTerm('');
    setFilterStatus('all');
    setSortBy('name');
    setSortOrder('asc');
  };

  if (!user) {
    return (
      <div className="loading-container">
        <FontAwesomeIcon icon={faSpinner} spin />
        <span>Cargando...</span>
      </div>
    );
  }

  // Si no es administrador, no mostrar esta página
  if (user.IDRol !== 1) {
    return null;
  }

  return (
    <div>
      <Dashboard />
      <div className={styles.container}>
        <div className={styles.headerRow}>
          <h1 className={styles.title}>Detalles de Productos</h1>
        </div>
        
        {error && (
          <div className={styles.errorMessage}>
            <FontAwesomeIcon icon={faExclamationCircle} /> {error}
          </div>
        )}
        
        {successMessage && (
          <div className={styles.successMessage}>
            <FontAwesomeIcon icon={faCheckCircle} /> {successMessage}
          </div>
        )}
        <div className={styles.filtersContainer}>
            <div className={styles.searchContainer}>
              <FontAwesomeIcon icon={faSearch} className={styles.searchIcon} />
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={styles.searchInput}
              />
            </div>
            
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="all">Todos los estados</option>
              <option value="available">Disponibles</option>
              <option value="out_of_stock">Agotados</option>
            </select>
            
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={styles.sortSelect}
            >
              <option value="name">Ordenar por Nombre</option>
              <option value="price">Ordenar por Precio</option>
              <option value="quantity">Ordenar por Cantidad</option>
            </select>
            
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className={styles.sortOrderButton}
              title={`Orden ${sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}`}
            >
              <FontAwesomeIcon icon={sortOrder === 'asc' ? faSortAmountUp : faSortAmountDown} />
            </button>
            
            <button
              onClick={clearFilters}
              className={styles.clearFiltersButton}
              title="Limpiar filtros"
            >
              <FontAwesomeIcon icon={faFilter} />
            </button>
          </div>
        <div className={styles.statsContainer}>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>{products.length}</div>
            <div className={styles.statLabel}>Total Productos</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>
              {products.filter(p => p.cantidad > 0).length}
            </div>
            <div className={styles.statLabel}>Disponibles</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>
              {products.filter(p => p.cantidad === 0).length}
            </div>
            <div className={styles.statLabel}>Agotados</div>
          </div>
          <div className={styles.statCard}>
            <div className={styles.statNumber}>
              {filteredProducts.length}
            </div>
            <div className={styles.statLabel}>Mostrando</div>
          </div>
        </div>
        
        {loading ? (
          <div className={styles.loadingSpinner}>
            <FontAwesomeIcon icon={faSpinner} spin />
            <span>Cargando productos...</span>
          </div>
        ) : (
          <>
            {filteredProducts && filteredProducts.length > 0 ? (
              <div className={styles.productGrid}>
                {filteredProducts.map((product) => (
                  <div 
                    key={product.IDProducto} 
                    className={`${styles.productCard} ${styles.clickable}`}
                    onClick={() => handleProductClick(product.IDProducto)}
                  >
                    <div className={`${styles.productHeader} ${getStatusColor(product.cantidad)}`}>
                      <h3 className={styles.productName}>{product.nomProducto}</h3>
                      <span className={styles.productStatus}>
                        <FontAwesomeIcon icon={getStatusIcon(product.cantidad)} />
                        {getStatusText(product.cantidad)}
                      </span>
                    </div>
                    
                    <div className={styles.productDetails}>
                      <div className={styles.detailItem}>
                        <FontAwesomeIcon icon={faTag} className={styles.detailIcon} />
                        <span>ID: {product.IDProducto}</span>
                      </div>
                      
                      <div className={styles.detailItem}>
                        <FontAwesomeIcon icon={faMoneyBillWave} className={styles.detailIcon} />
                        <span>Precio: {formatPrice(product.precio)}</span>
                      </div>
                      
                      <div className={styles.detailItem}>
                        <FontAwesomeIcon icon={faWarehouse} className={styles.detailIcon} />
                        <span>Stock: {product.cantidad}</span>
                      </div>
                      
                      <div className={styles.viewMoreLink}>
                        <FontAwesomeIcon icon={faInfoCircle} /> Ver detalles
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className={styles.noDataMessage}>
                <FontAwesomeIcon icon={faBox} />
                <p>No se encontraron productos que coincidan con los filtros aplicados</p>
                <button onClick={clearFilters} className={styles.clearFiltersButton}>
                  Limpiar filtros
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal de Detalles del Producto */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>
                <FontAwesomeIcon icon={faBox} />
                {selectedProductDetails?.nomProducto || ''}
              </h2>
              <button onClick={closeModal} className={styles.closeButton}>
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            {loadingModal ? (
              <div className={styles.modalLoading}>
                <FontAwesomeIcon icon={faSpinner} spin />
                <span>Cargando detalles...</span>
              </div>
            ) : (
              <div className={styles.modalBody}>
                <div className={`${styles.statusBadge} ${getStatusColor(selectedProductDetails?.cantidad)}`}>
                  <FontAwesomeIcon icon={getStatusIcon(selectedProductDetails?.cantidad)} />
                  {getStatusText(selectedProductDetails?.cantidad)}
                </div>

                <div className={styles.detailSection}>
                  <h3 className={styles.sectionTitle}>Información General</h3>
                  
                  <div className={styles.detailRow}>
                    <div className={styles.detailLabel}>
                      <FontAwesomeIcon icon={faTag} /> ID del Producto:
                    </div>
                    <div className={styles.detailValue}>{selectedProductDetails?.IDProducto}</div>
                  </div>
                  
                  <div className={styles.detailRow}>
                    <div className={styles.detailLabel}>
                      <FontAwesomeIcon icon={faBox} /> Nombre:
                    </div>
                    <div className={styles.detailValue}>{selectedProductDetails?.nomProducto}</div>
                  </div>
                  
                  <div className={styles.detailRow}>
                    <div className={styles.detailLabel}>
                      <FontAwesomeIcon icon={faMoneyBillWave} /> Precio Unitario:
                    </div>
                    <div className={styles.detailValue}>
                      {formatPrice(selectedProductDetails?.precio)}
                    </div>
                  </div>
                  
                  <div className={styles.detailRow}>
                    <div className={styles.detailLabel}>
                      <FontAwesomeIcon icon={faWarehouse} /> Stock Disponible:
                    </div>
                    <div className={styles.detailValue}>
                      {selectedProductDetails?.cantidad} unidades
                    </div>
                  </div>
                </div>

                <div className={styles.detailSection}>
                  <h3 className={styles.sectionTitle}>Análisis de Inventario</h3>
                  
                  <div className={styles.inventoryAnalysis}>
                    <div className={styles.analysisItem}>
                      <div className={styles.analysisLabel}>Estado del Stock:</div>
                      <div className={`${styles.analysisValue} ${getStatusColor(selectedProductDetails?.cantidad)}`}>
                        {selectedProductDetails?.cantidad > 10 ? 'Nivel óptimo' : 
                         selectedProductDetails?.cantidad > 0 ? 'Nivel bajo - Considerar reabastecimiento' : 
                         'Agotado - Reabastecimiento urgente'}
                      </div>
                    </div>
                    
                    <div className={styles.analysisItem}>
                      <div className={styles.analysisLabel}>Valor Total en Inventario:</div>
                      <div className={styles.analysisValue}>
                        {formatPrice(selectedProductDetails?.precio * selectedProductDetails?.cantidad)}
                      </div>
                    </div>
                    
                    <div className={styles.analysisItem}>
                      <div className={styles.analysisLabel}>Recomendación:</div>
                      <div className={styles.analysisValue}>
                        {selectedProductDetails?.cantidad === 0 ? 
                          'Producto agotado. Reabastecimiento inmediato requerido.' :
                          selectedProductDetails?.cantidad <= 5 ?
                          'Stock bajo. Considerar realizar pedido de reabastecimiento.' :
                          selectedProductDetails?.cantidad <= 10 ?
                          'Stock medio. Monitorear para próximo reabastecimiento.' :
                          'Stock en nivel óptimo. No requiere acción inmediata.'
                        }
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}