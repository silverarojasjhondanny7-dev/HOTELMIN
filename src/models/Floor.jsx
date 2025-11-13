import pool from '@/utils/db';

const Floor = {
  async getAllFloors() {
    try {
      const [rows] = await pool.query(`
        SELECT IDPiso, NumeroPiso
        FROM Piso
        ORDER BY NumeroPiso ASC
      `);
      return rows || []; 
    } catch (error) {
      console.error('Error en getAllFloors:', error);
      throw error;
    }
  },
  
  async getFloorById(id) {
    const [rows] = await pool.query(`
      SELECT IDPiso, NumeroPiso
      FROM Piso
      WHERE IDPiso = ?
    `, [id]);
    return rows[0];
  },

  async addFloor(floorData) {
    try {
      const [existingFloor] = await pool.query(
        'SELECT IDPiso FROM Piso WHERE NumeroPiso = ?',
        [floorData.NumeroPiso]
      );

      if (existingFloor.length > 0) {
        throw new Error('El número de piso ya existe');
      }

      const [result] = await pool.query(
        'INSERT INTO Piso (NumeroPiso) VALUES (?)',
        [floorData.NumeroPiso]
      );

      return {
        success: true,
        floor: {
          IDPiso: result.insertId,
          NumeroPiso: floorData.NumeroPiso
        }
      };
    } catch (error) {
      throw error;
    }
  },

  async updateFloor(id, floorData) {
    try {
      const [floorCheck] = await pool.query(
        'SELECT IDPiso FROM Piso WHERE IDPiso = ?',
        [id]
      );

      if (floorCheck.length === 0) {
        return { success: false, message: 'Piso no encontrado' };
      }

      const [existingFloor] = await pool.query(
        'SELECT IDPiso FROM Piso WHERE NumeroPiso = ? AND IDPiso != ?',
        [floorData.NumeroPiso, id]
      );

      if (existingFloor.length > 0) {
        throw new Error('El número de piso ya existe');
      }

      await pool.query(
        'UPDATE Piso SET NumeroPiso = ? WHERE IDPiso = ?',
        [floorData.NumeroPiso, id]
      );

      return {
        success: true,
        message: 'Piso actualizado con éxito',
        floor: {
          IDPiso: id,
          NumeroPiso: floorData.NumeroPiso
        }
      };
    } catch (error) {
      throw error;
    }
  },

  async deleteFloor(id) {
    try {
      const [roomCheck] = await pool.query(
        'SELECT IDHabitacion FROM Habitacion WHERE IDPiso = ? LIMIT 1',
        [id]
      );

      if (roomCheck.length > 0) {
        throw new Error('No se puede eliminar el piso porque tiene habitaciones asignadas');
      }

      const [result] = await pool.query(
        'DELETE FROM Piso WHERE IDPiso = ?',
        [id]
      );

      return { success: result.affectedRows > 0 };
    } catch (error) {
      throw error;
    }
  }
};

export default Floor;