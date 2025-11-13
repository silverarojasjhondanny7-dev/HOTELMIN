import pool from '@/utils/db';

const CheckIn = {
  async getAvailableRooms() {
    try {
      const [rows] = await pool.query(`
        SELECT h.IDHabitacion, h.NumeroHabitacion, t.NombreTipo, t.Capacidad, h.Precio
        FROM Habitacion h
        JOIN TipoHabitacion t ON h.IDTipo = t.IDTipo
        WHERE h.IDEstado = 1 -- Disponible
        ORDER BY h.NumeroHabitacion ASC
      `);
      return rows || [];
    } catch (error) {
      console.error('Error en getAvailableRooms:', error);
      throw error;
    }
  },

  async getGuests() {
    try {
      const [rows] = await pool.query(`
        SELECT IDHuesped, tipoDocumento, nombres, apellidos, procedencia
        FROM Huesped
        ORDER BY apellidos, nombres ASC
      `);
      return rows || [];
    } catch (error) {
      console.error('Error en getGuests:', error);
      throw error;
    }
  },

  async createCheckIn(checkInData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Crear la estancia
      const [estanciaResult] = await connection.query(
        'INSERT INTO Estancia (fechEntrada, estado) VALUES (NOW(), "Activa")'
      );
      const estanciaId = estanciaResult.insertId;

      // 2. Asociar huésped a la estancia
      for (const guestId of checkInData.guestIds) {
        await connection.query(
          'INSERT INTO EstanciaHuesped (IDEstancia, IDHuesped) VALUES (?, ?)',
          [estanciaId, guestId]
        );
      }

      // 3. Asociar la habitación a la estancia
      for (const roomId of checkInData.roomIds) {
        await connection.query(
          'INSERT INTO EstanciaHabitacion (IDEstancia, IDHabitacion) VALUES (?, ?)',
          [estanciaId, roomId]
        );

        // Actualizar estado de la habitación a "Ocupada"
        await connection.query(
          'UPDATE Habitacion SET IDEstado = 2 WHERE IDHabitacion = ?',
          [roomId]
        );
      }

      await connection.commit();

      return {
        success: true,
        estanciaId
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
};

export default CheckIn;