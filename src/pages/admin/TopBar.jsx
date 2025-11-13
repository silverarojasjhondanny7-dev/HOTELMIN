import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import { useSocket } from '@/hooks/useSocket';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUser, faSignOutAlt, faChevronDown, faBell, faSearch, 
  faCog, faQuestionCircle, faSun, faMoon, faUserCircle,
  faHotel, faClock, faCheckCircle
} from '@fortawesome/free-solid-svg-icons';
import styles from '@/styles/TopBar.module.css';

export default function TopBar({ collapsed, toggleSidebar, darkMode, setDarkMode }) {
  const router = useRouter();
  const { user, logout } = useAuth();
  const socket = useSocket('/admin');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifs, setNotifs] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Cargar notificaciones iniciales
  useEffect(() => {
    const cargarNotifs = async () => {
      try {
        const res = await fetch(`/api/notifs?userId=${user?.IDUsuario}`);
        if (res.ok) {
          const data = await res.json();
          setNotifs(data);
          setUnreadCount(data.filter(n => !n.leida).length);
        }
      } catch (error) {
        console.error('Error cargando notificaciones:', error);
      }
    };

    if (user) {
      cargarNotifs();
    }
  }, [user]);

  // Escuchar nuevas notificaciones via WebSocket
  useEffect(() => {
    if (socket) {
      socket.on('nuevaNotif', (newNotif) => {
        setNotifs(prev => [newNotif, ...prev.slice(0, 49)]);
        setUnreadCount(prev => prev + 1);
        
        // Mostrar notificación del navegador
        if (Notification.permission === 'granted') {
          new Notification('Nueva Reserva', {
            body: newNotif.mensaje,
            icon: '/favicon.ico'
          });
        }
      });

      return () => socket.off('nuevaNotif');
    }
  }, [socket]);

  // Solicitar permisos de notificación
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Cerrar dropdowns cuando se hace clic afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown')) {
        setProfileDropdownOpen(false);
        setNotifDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const marcarComoLeida = async (notifId) => {
    try {
      await fetch('/api/notifs', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notifId })
      });

      setNotifs(prev => prev.map(n => 
        n.IDNotif === notifId ? { ...n, leida: true } : n
      ));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marcando notificación:', error);
    }
  };

  const handleNotificationClick = async (notif) => {
    // Marcar como leída si no lo está
    if (!notif.leida) {
      await marcarComoLeida(notif.IDNotif);
    }
    
    // Cerrar el dropdown de notificaciones
    setNotifDropdownOpen(false);
    
    // Navegar a la página de reservas
    router.push('/admin/VerReservas');
  };

  const handleVerTodasClick = () => {
    // Cerrar el dropdown
    setNotifDropdownOpen(false);
    
    // Navegar a la página de reservas
    router.push('/admin/VerReservas');
  };

  const getNotifIcon = (tipo) => {
    switch (tipo) {
      case 'nueva_reserva': return faHotel;
      case 'cambio_estado': return faCheckCircle;
      default: return faBell;
    }
  };

  const formatFecha = (fecha) => {
    const now = new Date();
    const notifDate = new Date(fecha);
    const diff = Math.floor((now - notifDate) / 1000 / 60);
    
    if (diff < 1) return 'Ahora';
    if (diff < 60) return `Hace ${diff}m`;
    if (diff < 1440) return `Hace ${Math.floor(diff/60)}h`;
    return `Hace ${Math.floor(diff/1440)}d`;
  };

  const toggleDarkMode = () => {
    const newMode = !darkMode;
    setDarkMode(newMode);
    document.body.classList.toggle('dark-mode', newMode);
    localStorage.setItem('darkMode', newMode.toString());
  };

  const handleLogout = async () => {
    await logout();
    router.push('/admin/login');
  };

  const toggleProfileDropdown = () => {
    setProfileDropdownOpen(!profileDropdownOpen);
    setNotifDropdownOpen(false);
  };

  const toggleNotificationsDropdown = () => {
    setNotifDropdownOpen(!notifDropdownOpen);
    setProfileDropdownOpen(false);
  };

  const roleName = user?.IDRol === 1 ? 'Administrador' : 'Recepcionista';

  const getUserInitials = () => {
    if (!user) return 'U';
    const firstName = user.nombre || '';
    const lastName = user.apellido || '';
    return (firstName.charAt(0) + lastName.charAt(0)).toUpperCase();
  };

  return (
    <header className={`${styles.topbar} ${darkMode ? styles.darkMode : ''}`}>
      <div className={styles.topbarContainer}>
        <div className={styles.centerSection}>
          <div className={styles.searchContainer}>
            <FontAwesomeIcon icon={faSearch} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Buscar..."
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.rightSection}>
          <button
            className={styles.actionButton}
            onClick={toggleDarkMode}
            title="Cambiar tema"
          >
            <FontAwesomeIcon icon={darkMode ? faSun : faMoon} />
          </button>

          <button
            className={styles.actionButton}
            title="Ayuda"
          >
            <FontAwesomeIcon icon={faQuestionCircle} />
          </button>

          <button
            className={styles.actionButton}
            title="Configuración"
          >
            <FontAwesomeIcon icon={faCog} />
          </button>

          <div className={`${styles.dropdown} dropdown`}>
            <button
              className={`${styles.actionButton} ${styles.notificationButton}`}
              onClick={toggleNotificationsDropdown}
              title="Notificaciones"
            >
              <FontAwesomeIcon icon={faBell} />
              {unreadCount > 0 && (
                <span className={styles.notificationBadge}>{unreadCount}</span>
              )}
            </button>

            {notifDropdownOpen && (
              <div className={styles.dropdownMenu}>
                <div className={styles.dropdownHeader}>
                  <h4>Notificaciones</h4>
                </div>
                <div className={styles.dropdownContent}>
                  {notifs.length === 0 ? (
                    <div className={styles.noNotifs}>
                      No hay notificaciones
                    </div>
                  ) : (
                    notifs.slice(0, 5).map((notif) => (
                      <div 
                        key={notif.IDNotif}
                        className={`${styles.notificationItem} ${!notif.leida ? styles.unread : ''}`}
                        onClick={() => handleNotificationClick(notif)}
                        title="Clic para ver detalles en Reservas"
                      >
                        <div className={styles.notificationIcon}>
                          <FontAwesomeIcon icon={getNotifIcon(notif.tipo)} />
                        </div>
                        <div className={styles.notificationText}>
                          <p>{notif.mensaje}</p>
                          <span>{formatFecha(notif.fechaCreada)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className={styles.dropdownFooter}>
                  <button 
                    className={styles.viewAllButton}
                    onClick={handleVerTodasClick}
                  >
                    Ver todas las reservas
                  </button>
                </div>
              </div>
            )}
          </div>

          {user && (
            <div className={`${styles.dropdown} dropdown`}>
              <button
                className={styles.profileButton}
                onClick={toggleProfileDropdown}
              >
                <div className={styles.userAvatar}>
                  <span className={styles.avatarText}>{getUserInitials()}</span>
                </div>
                <div className={styles.userInfo}>
                  <span className={styles.userName}>{user.nombre + " " + user.apellido}</span>
                  <span className={styles.userRole}>{roleName}</span>
                </div>
                <FontAwesomeIcon 
                  icon={faChevronDown} 
                  className={`${styles.dropdownIcon} ${profileDropdownOpen ? styles.rotated : ''}`}
                />
              </button>

              {profileDropdownOpen && (
                <div className={styles.dropdownMenu}>
                  <div className={styles.profileHeader}>
                    <div className={styles.profileInfo}>
                      <div className={styles.profileAvatar}>
                        <span className={styles.profileAvatarText}>{getUserInitials()}</span>
                      </div>
                      <div className={styles.profileDetails}>
                        <h4>{user.nombre + " " + user.apellido}</h4>
                        <p>{roleName}</p>
                        <span className={styles.statusBadge}>En línea</span>
                      </div>
                    </div>
                  </div>
                  <div className={styles.dropdownContent}>
                    <button className={styles.dropdownItem}>
                      <FontAwesomeIcon icon={faUserCircle} />
                      <span>Mi Perfil</span>
                    </button>
                    <button className={styles.dropdownItem}>
                      <FontAwesomeIcon icon={faCog} />
                      <span>Configuración</span>
                    </button>
                    <hr className={styles.dropdownSeparator} />
                    <button 
                      className={`${styles.dropdownItem} ${styles.logoutItem}`}
                      onClick={handleLogout}
                    >
                      <FontAwesomeIcon icon={faSignOutAlt} />
                      <span>Cerrar Sesión</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}