import pool from '@/utils/db';

const Guest = {
  async createGuest(guestData) {
    try {
      // Verificar si el huésped ya existe
      const [existingGuest] = await pool.query(
        'SELECT IDHuesped FROM Huesped WHERE IDHuesped = ?',
        [guestData.IDHuesped]
      );

      if (existingGuest.length > 0) {
        const [guest] = await pool.query(
          'SELECT * FROM Huesped WHERE IDHuesped = ?',
          [guestData.IDHuesped]
        );
        return {
          success: true,
          guest: guest[0],
          isExisting: true
        };
      }

      // Insertar nuevo huésped
      await pool.query(
        'INSERT INTO Huesped (IDHuesped, tipoDocumento, nombres, apellidos, procedencia) VALUES (?, ?, ?, ?, ?)',
        [
          guestData.IDHuesped,
          guestData.tipoDocumento,
          guestData.nombres,
          guestData.apellidos,
          guestData.procedencia
        ]
      );

      const [newGuest] = await pool.query(
        'SELECT * FROM Huesped WHERE IDHuesped = ?',
        [guestData.IDHuesped]
      );

      return {
        success: true,
        guest: newGuest[0],
        isExisting: false
      };
    } catch (error) {
      throw error;
    }
  },

  async createEstancia(guestId, roomId, fechaSalida, montoTotal) {
    const connection = await pool.getConnection();
    
    try {
      await connection.beginTransaction();
      
      const [estanciaResult] = await connection.query(
        'INSERT INTO Estancia (fechEntrada, fechSalida, estado) VALUES (NOW(), ?, "Activa")',
        [fechaSalida]
      );
      
      const estanciaId = estanciaResult.insertId;
      
      // Asociar huésped a la estancia
      await connection.query(
        'INSERT INTO EstanciaHuesped (IDEstancia, IDHuesped) VALUES (?, ?)',
        [estanciaId, guestId]
      );
      
      // Asociar habitación a la estancia
      await connection.query(
        'INSERT INTO EstanciaHabitacion (IDEstancia, IDHabitacion) VALUES (?, ?)',
        [estanciaId, roomId]
      );
      
      // Actualizar estado de la habitación a ocupada
      await connection.query(
        'UPDATE Habitacion SET IDEstado = 2 WHERE IDHabitacion = ?',
        [roomId]
      );
      
      // Obtener el precio de la habitación 
      const [habitacionResult] = await connection.query(
        'SELECT Precio FROM Habitacion WHERE IDHabitacion = ?',
        [roomId]
      );
      
      const montoPago = montoTotal || habitacionResult[0].Precio;
      
      await connection.query(
        'INSERT INTO Pago (fechaPago, montoPago, IDEstancia) VALUES (NOW(), ?, ?)',
        [montoPago, estanciaId]
      );
      
      await connection.commit();
      
      // Obtener datos completos de la estancia
      const [estancia] = await pool.query(`
        SELECT e.*, h.IDHuesped, h.nombres, h.apellidos, h.procedencia, h.tipoDocumento,
               ha.IDHabitacion, ha.NumeroHabitacion, t.NombreTipo, ha.Precio,
               p.IDPago, p.montoPago, p.fechaPago
        FROM Estancia e
        JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
        JOIN Huesped h ON eh.IDHuesped = h.IDHuesped
        JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
        JOIN Habitacion ha ON eha.IDHabitacion = ha.IDHabitacion
        JOIN TipoHabitacion t ON ha.IDTipo = t.IDTipo
        LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
        WHERE e.IDEstancia = ?
      `, [estanciaId]);
      
      return {
        success: true,
        estancia: estancia[0]
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
};

export default Guest;