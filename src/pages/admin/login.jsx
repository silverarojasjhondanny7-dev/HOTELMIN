import { useState } from 'react';
import { useRouter } from 'next/router';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser, faLock, faHotel, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '@/context/AuthContext';
import styles from '@/styles/login.module.css';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const { login } = useAuth();
  
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'login',
          username,
          password
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Usar el método login del contexto para guardar la información del usuario
        login(data.user);
        router.push('/admin/Menu');
      } else {
        // Mostrar mensaje de error específico
        setError(data.message || 'Error al iniciar sesión');
      }
    } catch (err) {
      setError('Ocurrió un error al conectar con el servidor');
      console.error('Error de conexión:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };
  
  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginOverlay}>
        <div className={styles.loginBox}>
          <div className={styles.loginHeader}>
            <FontAwesomeIcon icon={faHotel} className={styles.logoIcon} />
            <h1 className={styles.loginTitle}>Hotel</h1>
            <p className={styles.loginSubtitle}>Sistema de Gestión Hotelera</p>
          </div>
          
          {error && (
            <div className={styles.errorMessage}>
              {error}
              {error === 'Usuario inhabilitado. Contacte al administrador.' && (
                <p className={styles.errorHelp}>
                  Si cree que esto es un error, por favor contacte al soporte técnico.
                </p>
              )}
            </div>
          )}
          
          <form onSubmit={handleLogin} className={styles.loginForm}>
            <div className={styles.formGroup}>
              <label htmlFor="username">Usuario</label>
              <div className={styles.inputWrapper}>
                <FontAwesomeIcon icon={faUser} className={styles.inputIcon} />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Ingrese su nombre de usuario"
                  required
                  autoFocus
                />
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label htmlFor="password">Contraseña</label>
              <div className={styles.inputWrapper}>
                <FontAwesomeIcon icon={faLock} className={styles.inputIcon} />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ingrese su contraseña"
                  required
                />
                <FontAwesomeIcon 
                  icon={showPassword ? faEyeSlash : faEye}
                  className={styles.passwordToggle}
                  onClick={togglePasswordVisibility}
                />
              </div>
            </div>
            
            <div className={styles.formActions}>
              <button 
                type="submit" 
                className={styles.loginButton}
                disabled={isLoading}
              >
                {isLoading ? 'Iniciando sesión...' : 'Iniciar Sesión'}
              </button>
              <div className={styles.rememberForgot}>
                <div className={styles.rememberMe}>
                  <input type="checkbox" id="remember" />
                  <label htmlFor="remember">Recordarme</label>
                </div>
                <a href="#" className={styles.forgotPassword}>¿Olvidó su contraseña?</a>
              </div>
            </div>
          </form>
          
          <footer className={styles.loginFooter}>
            <p>© {new Date().getFullYear()} Todos los derechos reservados.</p>
            <p className={styles.support}>¿Necesita ayuda? <a href="#">Contáctenos</a></p>
          </footer>
        </div>
      </div>
    </div>
  );
}