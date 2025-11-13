// src/controllers/authController.js
import bcrypt from 'bcryptjs';
import User from '@/models/User';

const authController = {
  async login(req, res) {
    const { username, password } = req.body;
    try {
      // Obtener usuario con su rol y datos de empleado
      const user = await User.findByUsernameWithDetails(username);
      if (!user) {
        return res.status(401).json({ message: 'Usuario no encontrado' });
      }
      // Verificar si el usuario está habilitado
      if (!user.estado) {
        return res.status(403).json({ message: 'Usuario inhabilitado. Contacte al administrador.' });
      }
      const isMatch = await bcrypt.compare(password, user.clave);
      if (!isMatch) {
        return res.status(401).json({ message: 'Contraseña incorrecta' });
      }
      // No see envia la contraseña al cliente
      const { clave, ...userWithoutPassword } = user;
      res.status(200).json({ 
        message: 'Login exitoso', 
        user: userWithoutPassword 
      });
    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({ message: 'Error en el servidor', error: error.message });
    }
  },
  async register(req, res) {
    const { username, password, role } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        Usuario: username,
        clave: hashedPassword,
        IDRol: role,
        estado: true // Que el usuario se crea habilitado por defecto
      };
      const userId = await User.createUser(newUser);
      res.status(201).json({ message: 'Usuario registrado', userId });
    } catch (error) {
      res.status(500).json({ message: 'Error en el servidor', error: error.message });
    }
  }
};

export default authController;