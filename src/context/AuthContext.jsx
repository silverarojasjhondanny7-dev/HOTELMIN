// src/context/AuthContext.js
import { createContext, useState, useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import CryptoJS from 'crypto-js';

const SECRET_KEY = 'tu-clave-secreta-aqui'; // Cambia esto por una clave segura

const AuthContext = createContext();

// Función para encriptar datos
const encryptData = (data) => {
  return CryptoJS.AES.encrypt(JSON.stringify(data), SECRET_KEY).toString();
};

// Función para desencriptar datos
const decryptData = (ciphertext) => {
  const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY);
  try {
    return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
  } catch (error) {
    console.error('Error decrypting data:', error);
    return null;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const encryptedUser = localStorage.getItem('user');
        if (encryptedUser) {
          const decryptedUser = decryptData(encryptedUser);
          if (decryptedUser) {
            setUser(decryptedUser);
          } else {
            // Datos corruptos, limpiar
            localStorage.removeItem('user');
          }
        }
      } catch (error) {
        console.error('Error decrypting user:', error);
        localStorage.removeItem('user');
      } finally {
        setLoading(false);
      }
    }
  }, []);

  const login = (userData) => {
    try {
      setUser(userData);
      const encryptedUser = encryptData(userData);
      localStorage.setItem('user', encryptedUser);
    } catch (error) {
      console.error('Error encrypting/saving user:', error);
    }
  };

  const logout = () => {
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
    }
    router.push('/admin/login');
  };

  const isAuthenticated = !!user;

  return (
    <AuthContext.Provider value={{ user, login, logout, loading, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};