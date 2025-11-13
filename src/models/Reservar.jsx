import pool from '@/utils/db';

const Reservation = {
  async getAvailableRooms({ floorId, startDate, endDate }) {
    try {
      const [rooms] = await pool.query(`
        SELECT 
          h.IDHabitacion, 
          h.NumeroHabitacion, 
          th.NombreTipo, 
          th.Descripcion, 
          th.Capacidad, 
          h.Precio,
          CASE 
            WHEN h.IDEstado = 4 THEN 'Mantenimiento'
            WHEN EXISTS (
              SELECT 1 FROM EstanciaHabitacion eh
              JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
              WHERE eh.IDHabitacion = h.IDHabitacion
                AND e.estado = 'Reservada'
                AND (
                  (e.fechEntrada < ? AND e.fechSalida > ?)
                  OR (e.fechEntrada BETWEEN ? AND ?)
                  OR (e.fechSalida BETWEEN ? AND ?)
                  OR (? < e.fechEntrada AND ? > e.fechSalida)
                )
            ) THEN 'Reservada'
            WHEN EXISTS (
              SELECT 1 FROM EstanciaHabitacion eh
              JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
              WHERE eh.IDHabitacion = h.IDHabitacion
                AND e.estado = 'Activa'
            ) THEN 'Ocupada'
            ELSE 'Disponible'
          END AS Estado
        FROM Habitacion h
        JOIN TipoHabitacion th ON h.IDTipo = th.IDTipo
        WHERE h.IDPiso = ?
        ORDER BY h.NumeroHabitacion ASC
      `, [
        endDate, startDate,
        startDate, endDate,
        startDate, endDate,
        startDate, endDate,
        floorId
      ]);

      return rooms;
    } catch (error) {
      console.error('Error en getAvailableRooms:', error);
      throw error;
    }
  },

  async createReservation(reservationData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Verificar o crear huésped
      let [existingGuest] = await connection.query(
        'SELECT * FROM Huesped WHERE IDHuesped = ?',
        [reservationData.IDHuesped]
      );

      if (existingGuest.length === 0) {
        await connection.query(
          `INSERT INTO Huesped 
          (IDHuesped, tipoDocumento, nombres, apellidos, procedencia, telefono, email) 
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            reservationData.IDHuesped,
            reservationData.tipoDocumento,
            reservationData.nombres,
            reservationData.apellidos,
            reservationData.procedencia,
            reservationData.telefono,
            reservationData.email
          ]
        );
      }

      // 2. Crear la estancia/reserva
      const [estanciaResult] = await connection.query(
        `INSERT INTO Estancia 
        (tipoEstancia, fechaReserva, fechEntrada, fechSalida, estado, montoTotal, montoAdelanto, observaciones) 
        VALUES (?, NOW(), ?, ?, 'Reservada', ?, ?, ?)`,
        [
          'Reserva',
          reservationData.fechaEntrada,
          reservationData.fechaSalida,
          reservationData.montoTotal,
          reservationData.montoAdelanto || 0,
          reservationData.observaciones || ''
        ]
      );
      
      const estanciaId = estanciaResult.insertId;

      // 3. Asociar huésped a la estancia
      await connection.query(
        'INSERT INTO EstanciaHuesped (IDEstancia, IDHuesped) VALUES (?, ?)',
        [estanciaId, reservationData.IDHuesped]
      );

      // 4. Asociar habitación a la estancia
      await connection.query(
        'INSERT INTO EstanciaHabitacion (IDEstancia, IDHabitacion) VALUES (?, ?)',
        [estanciaId, reservationData.roomId]
      );

      // 5. NO actualizar estado de la habitación - se mantiene disponible

      // 6. Registrar pago si hay adelanto
      if (reservationData.montoAdelanto > 0) {
        await connection.query(
          'INSERT INTO Pago (fechaPago, montoPago, IDEstancia) VALUES (NOW(), ?, ?)',
          [reservationData.montoAdelanto, estanciaId]
        );
      }

      await connection.commit();

      return {
        IDEstancia: estanciaId,
        IDHabitacion: reservationData.roomId,
        IDHuesped: reservationData.IDHuesped,
        fechaEntrada: reservationData.fechaEntrada,
        fechaSalida: reservationData.fechaSalida,
        montoTotal: reservationData.montoTotal,
        montoAdelanto: reservationData.montoAdelanto || 0
      };
    } catch (error) {
      await connection.rollback();
      console.error('Error en createReservation:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  async getFloors() {
    try {
      const [floors] = await pool.query('SELECT * FROM Piso ORDER BY NumeroPiso ASC');
      return floors;
    } catch (error) {
      console.error('Error en getFloors:', error);
      throw error;
    }
  }
};

export default Reservation;