import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faThLarge,
  faUsers,
  faBed,
  faList,
  faInfoCircle,
  faDoorOpen,
  faCartShopping,
  faCashRegister,
  faChartBar,
  faChevronDown,
  faChevronUp,
  faUser,
  faBars,
  faTimes,
  faCalendarCheck,
  faKey,
  faBrain
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/Menu.module.css';
import TopBar from './TopBar';

export default function Sidebar() {
  const router = useRouter();
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [openDropdowns, setOpenDropdowns] = useState({
    dashboard: false, // Agregado el nuevo dropdown
    rooms: false,
    reception: false,
    bookings: false,
    products: false
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    // Check for dark mode preference
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode) {
      setDarkMode(savedMode === 'true');
      document.body.classList.toggle('dark-mode', savedMode === 'true');
    }

    // Function to check if device is mobile
    const checkIsMobile = () => {
      return typeof window !== 'undefined' && window.innerWidth <= 768;
    };

    // Initial check
    const mobile = checkIsMobile();
    setIsMobile(mobile);

    // Set initial sidebar state based on device
    if (mobile) {
      setCollapsed(false);
      setMobileMenuOpen(false);
    } else {
      const sidebarState = localStorage.getItem('sidebarCollapsed');
      if (sidebarState) {
        setCollapsed(sidebarState === 'true');
      }
    }

    const handleResize = () => {
      const mobile = checkIsMobile();
      setIsMobile(mobile);
      
      if (mobile) {
        setMobileMenuOpen(false);
        setCollapsed(false);
      } else {
        setMobileMenuOpen(false);
        const sidebarState = localStorage.getItem('sidebarCollapsed');
        setCollapsed(sidebarState === 'true');
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  const toggleSidebar = () => {
    if (isMobile) {
      setMobileMenuOpen(!mobileMenuOpen);
    } else {
      const newState = !collapsed;
      setCollapsed(newState);
      localStorage.setItem('sidebarCollapsed', newState.toString());
    }
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const toggleDropdown = (dropdown) => {
    setOpenDropdowns((prev) => ({
      ...prev,
      [dropdown]: !prev[dropdown],
    }));
  };

  const isActiveRoute = (route) => {
    return router.pathname === route;
  };

  const closeMobileMenu = () => {
    if (isMobile) {
      setMobileMenuOpen(false);
    }
  };

  // Determinar si mostrar secciones de administrador
  const isAdmin = user?.IDRol === 1;

  return (
    <>
      <TopBar 
        collapsed={collapsed}
        toggleSidebar={toggleSidebar}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
      />

      <button 
        className={styles.mobileMenuToggle} 
        onClick={toggleMobileMenu}
        aria-label="Toggle menu"
      >
        <FontAwesomeIcon icon={mobileMenuOpen ? faTimes : faBars} />
      </button>

      {mobileMenuOpen && (
        <div className={styles.overlay} onClick={closeMobileMenu}></div>
      )}

      <aside 
        className={`
          ${styles.sidebar} 
          ${collapsed && !isMobile ? styles.collapsed : ''} 
          ${mobileMenuOpen ? styles.mobileOpen : ''}
          ${darkMode ? styles.darkMode : ''}
        `}
      >
        <div className={styles.sidebarHeader}>
          <div className={styles.logoContainer}>
            {collapsed && !isMobile ? (
              <div className={styles.logoSmall}>
                <span>HM</span>
              </div>
            ) : (
              <div className={styles.logo}>
                <span>Hotel Manager</span>
              </div>
            )}
          </div>
        </div>

        <nav className={styles.sidebarMenu}>
          {/* Dashboard - Solo visible para admin */}
          {isAdmin && (!collapsed || isMobile) && <h6 className={styles.menuCategory}>Dashboard</h6>}
          
          <ul className={styles.navList}>
            {/* Dashboard dropdown - Solo visible para admin */}
            {isAdmin && (
              <li className={`
                ${styles.navItem} 
                ${styles.hasDropdown} 
                ${openDropdowns.dashboard ? styles.open : ''}
              `}>
                <button 
                  className={styles.navLink}
                  onClick={(e) => {
                    e.preventDefault();
                    toggleDropdown('dashboard');
                  }}
                >
                  <span className={styles.iconWrapper}>
                    <FontAwesomeIcon icon={faThLarge} />
                  </span>
                  {(!collapsed || isMobile) && (
                    <>
                      <span className={styles.linkText}>Dashboard</span>
                      <FontAwesomeIcon 
                        icon={openDropdowns.dashboard ? faChevronUp : faChevronDown} 
                        className={styles.dropdownIcon}
                      />
                    </>
                  )}
                  {collapsed && !isMobile && <span className={styles.tooltip}>Dashboard</span>}
                </button>
                
                <ul className={styles.dropdownMenu}>
                  <li>
                    <Link href="/admin/Dashboard" className={styles.dropdownItem} onClick={closeMobileMenu}>
                      <FontAwesomeIcon icon={faThLarge} className={styles.smallIcon} />
                      <span>Dashboard</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/DashboarsAI" className={styles.dropdownItem} onClick={closeMobileMenu}>
                      <FontAwesomeIcon icon={faBrain} className={styles.smallIcon} />
                      <span>Dashboard con IA</span>
                    </Link>
                  </li>
                </ul>
              </li>
            )}
            
            {/* Gestión - Solo visible para admin */}
            {isAdmin && (!collapsed || isMobile) && <h6 className={styles.menuCategory}>Gestión</h6>}
            
            {/* Items de gestión - Solo visibles para admin */}
            {isAdmin && (
              <li className={`${styles.navItem} ${isActiveRoute('/admin/employees') ? styles.active : ''}`}>
                <Link href="/admin/employees" className={styles.navLink} onClick={closeMobileMenu}>
                  <span className={styles.iconWrapper}>
                    <FontAwesomeIcon icon={faUsers} />
                  </span>
                  {(!collapsed || isMobile) && <span className={styles.linkText}>Gestión de Empleados</span>}
                  {collapsed && !isMobile && <span className={styles.tooltip}>Gestión de Empleados</span>}
                </Link>
              </li>
            )}
            
            {isAdmin && (
              <li className={`${styles.navItem} ${isActiveRoute('/admin/Huesped') ? styles.active : ''}`}>
                <Link href="/admin/Huesped" className={styles.navLink} onClick={closeMobileMenu}>
                  <span className={styles.iconWrapper}>
                    <FontAwesomeIcon icon={faUsers} />
                  </span>
                  {(!collapsed || isMobile) && <span className={styles.linkText}>Gestión de Huespedes</span>}
                  {collapsed && !isMobile && <span className={styles.tooltip}>Gestión de Huespedes</span>}
                </Link>
              </li>
            )}

            {isAdmin && (
              <li className={`
                ${styles.navItem} 
                ${styles.hasDropdown} 
                ${openDropdowns.rooms ? styles.open : ''}
              `}>
                <button 
                  className={styles.navLink}
                  onClick={(e) => {
                    e.preventDefault();
                    toggleDropdown('rooms');
                  }}
                >
                  <span className={styles.iconWrapper}>
                    <FontAwesomeIcon icon={faBed} />
                  </span>
                  {(!collapsed || isMobile) && (
                    <>
                      <span className={styles.linkText}>Gestión de Habitaciones</span>
                      <FontAwesomeIcon 
                        icon={openDropdowns.rooms ? faChevronUp : faChevronDown} 
                        className={styles.dropdownIcon}
                      />
                    </>
                  )}
                  {collapsed && !isMobile && <span className={styles.tooltip}>Gestión de Habitaciones</span>}
                </button>
                
                <ul className={styles.dropdownMenu}>
                  <li>
                    <Link href="/admin/Floors" className={styles.dropdownItem} onClick={closeMobileMenu}>
                      <FontAwesomeIcon icon={faList} className={styles.smallIcon} />
                      <span>Lista de Habitaciones</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/RoomDetails" className={styles.dropdownItem} onClick={closeMobileMenu}>
                      <FontAwesomeIcon icon={faInfoCircle} className={styles.smallIcon} />
                      <span>Detalles de Habitaciones</span>
                    </Link>
                  </li>
                </ul>
              </li>
            )}
            
            {/* Gestión de Productos - Modificado para incluir dropdown */}
            {isAdmin && (
              <li className={`
                ${styles.navItem} 
                ${styles.hasDropdown} 
                ${openDropdowns.products ? styles.open : ''}
              `}>
                <button 
                  className={styles.navLink}
                  onClick={(e) => {
                    e.preventDefault();
                    toggleDropdown('products');
                  }}
                >
                  <span className={styles.iconWrapper}>
                    <FontAwesomeIcon icon={faCashRegister} />
                  </span>
                  {(!collapsed || isMobile) && (
                    <>
                      <span className={styles.linkText}>Gestión de Productos</span>
                      <FontAwesomeIcon 
                        icon={openDropdowns.products ? faChevronUp : faChevronDown} 
                        className={styles.dropdownIcon}
                      />
                    </>
                  )}
                  {collapsed && !isMobile && <span className={styles.tooltip}>Gestión de Productos</span>}
                </button>
                
                <ul className={styles.dropdownMenu}>
                  <li>
                    <Link href="/admin/Productos" className={styles.dropdownItem} onClick={closeMobileMenu}>
                      <FontAwesomeIcon icon={faList} className={styles.smallIcon} />
                      <span>Lista de Productos</span>
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/DetalleProducto" className={styles.dropdownItem} onClick={closeMobileMenu}>
                      <FontAwesomeIcon icon={faInfoCircle} className={styles.smallIcon} />
                      <span>Detalles de Productos</span>
                    </Link>
                  </li>
                </ul>
              </li>
            )}

            {/* Operaciones - Visible para todos los roles */}
            {(!collapsed || isMobile) && <h6 className={styles.menuCategory}>Operaciones</h6>}

            {/* Módulo de Recepción - Visible para todos los roles */}
            <li className={`
              ${styles.navItem} 
              ${styles.hasDropdown} 
              ${openDropdowns.reception ? styles.open : ''}
            `}>
              <button 
                className={styles.navLink}
                onClick={(e) => {
                  e.preventDefault();
                  toggleDropdown('reception');
                }}
              >
                <span className={styles.iconWrapper}>
                  <FontAwesomeIcon icon={faDoorOpen} />
                </span>
                {(!collapsed || isMobile) && (
                  <>
                    <span className={styles.linkText}>Módulo de Recepción</span>
                    <FontAwesomeIcon 
                      icon={openDropdowns.reception ? faChevronUp : faChevronDown} 
                      className={styles.dropdownIcon}
                    />
                  </>
                )}
                {collapsed && !isMobile && <span className={styles.tooltip}>Módulo de Recepción</span>}
              </button>
              
              <ul className={styles.dropdownMenu}>
                <li>
                  <Link href="/admin/checkIn" className={styles.dropdownItem} onClick={closeMobileMenu}>
                    <FontAwesomeIcon icon={faKey} className={styles.smallIcon} />
                    <span>Registrar Huesped</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admin/checkOut" className={styles.dropdownItem} onClick={closeMobileMenu}>
                    <FontAwesomeIcon icon={faDoorOpen} className={styles.smallIcon} />
                    <span>Liberar habitacion</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admin/Ventas" className={styles.dropdownItem} onClick={closeMobileMenu}>
                    <FontAwesomeIcon icon={faCartShopping} className={styles.smallIcon} />
                    <span>Venta</span>
                  </Link>
                </li>
              </ul>
            </li>

            {/* Gestión de Reservas - Visible para todos los roles */}
            <li className={`
              ${styles.navItem} 
              ${styles.hasDropdown} 
              ${openDropdowns.bookings ? styles.open : ''}
            `}>
              <button 
                className={styles.navLink}
                onClick={(e) => {
                  e.preventDefault();
                  toggleDropdown('bookings');
                }}
              >
                <span className={styles.iconWrapper}>
                  <FontAwesomeIcon icon={faCalendarCheck} />
                </span>
                {(!collapsed || isMobile) && (
                  <>
                    <span className={styles.linkText}>Modulo Reservas</span>
                    <FontAwesomeIcon 
                      icon={openDropdowns.bookings ? faChevronUp : faChevronDown} 
                      className={styles.dropdownIcon}
                    />
                  </>
                )}
                {collapsed && !isMobile && <span className={styles.tooltip}>Gestión de Reservas</span>}
              </button>
              
              <ul className={styles.dropdownMenu}>
                <li>
                  <Link href="/admin/VerReservas" className={styles.dropdownItem} onClick={closeMobileMenu}>
                    <FontAwesomeIcon icon={faList} className={styles.smallIcon} />
                    <span>Ver Reservas</span>
                  </Link>
                </li>
                <li>
                  <Link href="/admin/Reservas" className={styles.dropdownItem} onClick={closeMobileMenu}>
                    <FontAwesomeIcon icon={faCalendarCheck} className={styles.smallIcon} />
                    <span>Nueva Reserva</span>
                  </Link>
                </li>
              </ul>
            </li>
            
            {/* Reportes - Solo visible para admin */}
            {isAdmin && (
              <li className={`${styles.navItem} ${isActiveRoute('/admin/reports') ? styles.active : ''}`}>
                <Link href="/admin/reports" className={styles.navLink} onClick={closeMobileMenu}>
                  <span className={styles.iconWrapper}>
                    <FontAwesomeIcon icon={faChartBar} />
                  </span>
                  {(!collapsed || isMobile) && <span className={styles.linkText}>Reportes</span>}
                  {collapsed && !isMobile && <span className={styles.tooltip}>Reportes</span>}
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </aside>
    </>
  );
}