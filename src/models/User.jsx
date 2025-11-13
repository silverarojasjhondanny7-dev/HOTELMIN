// src/models/User.js
import pool from '@/utils/db';

const User = {
  async findByUsername(username) {
    const [rows] = await pool.query('SELECT * FROM Usuario WHERE Usuario = ?', [username]);
    return rows[0];
  },
  
  async findByUsernameWithDetails(username) {
    const [rows] = await pool.query(
      `SELECT u.*, r.nombreRol, e.nombre, e.apellido, e.email 
       FROM Usuario u 
       LEFT JOIN Rol r ON u.IDRol = r.IDRol 
       LEFT JOIN Empleado e ON u.IDUsuario = e.IDUsuario 
       WHERE u.Usuario = ?`,
      [username]
    );
    return rows[0];
  },
  
  async createUser(user) {
    const { Usuario, clave, IDRol, estado = true } = user;
    const [result] = await pool.query(
      'INSERT INTO Usuario (Usuario, clave, IDRol, estado) VALUES (?, ?, ?, ?)',
      [Usuario, clave, IDRol, estado]
    );
    return result.insertId;
  },
  
  async updateUserStatus(userId, estado) {
    const [result] = await pool.query(
      'UPDATE Usuario SET estado = ? WHERE IDUsuario = ?',
      [estado, userId]
    );
    return result.affectedRows > 0;
  }
};

export default User;