// models/RoomType.js
import pool from '@/utils/db';

const RoomType = {
  async getAll() {
    try {
      const [rows] = await pool.query(`
        SELECT IDTipo, NombreTipo, Descripcion, Capacidad
        FROM TipoHabitacion
        ORDER BY NombreTipo ASC
      `);
      return rows || [];
    } catch (error) {
      console.error('Error en getAll:', error);
      throw error;
    }
  },

  async create(data) {
    try {
      const { NombreTipo, Descripcion, Capacidad } = data;
      
      const [result] = await pool.query(
        `INSERT INTO TipoHabitacion (NombreTipo, Descripcion, Capacidad) 
         VALUES (?, ?, ?)`,
        [NombreTipo, Descripcion, Capacidad]
      );
      
      if (result.affectedRows === 0) {
        throw new Error('No se pudo crear el tipo de habitación');
      }
      
      return {
        IDTipo: result.insertId,
        NombreTipo,
        Descripcion,
        Capacidad
      };
    } catch (error) {
      console.error('Error en create:', error);
      throw error;
    }
  }
};

export default RoomType;