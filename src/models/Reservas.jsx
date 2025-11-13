// models/Reservas.js
import db from '@/utils/db';

const Reserva = {
  // Método para cancelar reservas vencidas - CORREGIDO PARA CONSIDERAR PAGOS
  async cancelarReservasVencidas() {
    const query = `
      UPDATE Estancia e
      LEFT JOIN (
        SELECT IDEstancia, COALESCE(SUM(montoPago), 0) as totalPagado
        FROM Pago 
        GROUP BY IDEstancia
      ) p ON e.IDEstancia = p.IDEstancia
      SET e.estado = 'Cancelada',
          e.observaciones = CASE 
            WHEN e.observaciones IS NULL OR e.observaciones = '' 
            THEN 'CANCELADA AUTOMÁTICAMENTE - SIN PAGO' 
            ELSE CONCAT(e.observaciones, ' - CANCELADA AUTOMÁTICAMENTE - SIN PAGO') 
          END
      WHERE e.estado IN ('Reservada', 'Reservado', 'Confirmado', 'Pendiente')
      AND DATE(e.fechEntrada) < CURDATE()
      AND e.tipoEstancia = 'Reserva'
      AND COALESCE(p.totalPagado, 0) = 0
    `;
    
    try {
      const [result] = await db.execute(query);
      console.log(`Reservas canceladas automáticamente (sin pago): ${result.affectedRows}`);
      return result.affectedRows;
    } catch (error) {
      console.error('Error cancelando reservas vencidas:', error);
      throw error;
    }
  },

  async getAllReservas() {
    // Primero cancelar las reservas vencidas
    await this.cancelarReservasVencidas();
    
    const query = `
      SELECT 
        e.IDEstancia,
        e.fechaReserva,
        e.fechEntrada,
        e.fechSalida,
        e.estado,
        e.montoTotal,
        e.montoAdelanto,
        e.observaciones,
        e.paymentStatus,
        e.transactionId,
        h.IDHuesped,
        h.nombres,
        h.apellidos,
        h.telefono,
        h.email,
        h.procedencia,
        GROUP_CONCAT(DISTINCT hab.NumeroHabitacion ORDER BY hab.NumeroHabitacion SEPARATOR ', ') as habitaciones,
        COALESCE(SUM(DISTINCT p.montoPago), 0) as totalPagado
      FROM Estancia e
      LEFT JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
      LEFT JOIN Huesped h ON eh.IDHuesped = h.IDHuesped
      LEFT JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
      LEFT JOIN Habitacion hab ON eha.IDHabitacion = hab.IDHabitacion
      LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
      WHERE e.tipoEstancia = 'Reserva' 
      AND e.estado IN ('Pendiente', 'Confirmado', 'Reservada', 'Reservado', 'Activa', 'Finalizada', 'Cancelada')
      GROUP BY e.IDEstancia, h.IDHuesped, e.fechaReserva, e.fechEntrada, e.fechSalida, 
               e.estado, e.montoTotal, e.montoAdelanto, e.observaciones, e.paymentStatus, 
               e.transactionId, h.nombres, h.apellidos, h.telefono, h.email, h.procedencia
      ORDER BY e.fechaReserva DESC
    `;
    
    try {
      const [rows] = await db.execute(query);
      return rows;
    } catch (error) {
      console.error('Error obteniendo reservas:', error);
      throw error;
    }
  },

  async getReservaById(id) {
    // Cancelar reservas vencidas antes de buscar
    await this.cancelarReservasVencidas();
    
    const query = `
      SELECT 
        e.*,
        h.IDHuesped,
        h.nombres,
        h.apellidos,
        h.telefono,
        h.email,
        h.procedencia,
        GROUP_CONCAT(DISTINCT hab.NumeroHabitacion ORDER BY hab.NumeroHabitacion SEPARATOR ', ') as habitaciones,
        GROUP_CONCAT(DISTINCT hab.IDHabitacion ORDER BY hab.IDHabitacion SEPARATOR ',') as habitacionesIds,
        COALESCE(SUM(DISTINCT p.montoPago), 0) as totalPagado
      FROM Estancia e
      LEFT JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
      LEFT JOIN Huesped h ON eh.IDHuesped = h.IDHuesped
      LEFT JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
      LEFT JOIN Habitacion hab ON eha.IDHabitacion = hab.IDHabitacion
      LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
      WHERE e.IDEstancia = ? 
      AND e.tipoEstancia = 'Reserva'
      AND e.estado NOT IN ('Cancelada')
      GROUP BY e.IDEstancia, h.IDHuesped, e.fechaReserva, e.fechEntrada, e.fechSalida, 
               e.estado, e.montoTotal, e.montoAdelanto, e.observaciones, e.paymentStatus, 
               e.transactionId, h.nombres, h.apellidos, h.telefono, h.email, h.procedencia
    `;
    
    try {
      const [rows] = await db.execute(query, [id]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error obteniendo reserva por ID:', error);
      throw error;
    }
  },

  async getReservasStatistics() {
    // Cancelar reservas vencidas antes de calcular estadísticas
    await this.cancelarReservasVencidas();
    
    const query = `
      SELECT 
        COUNT(*) as totalReservas,
        SUM(CASE WHEN estado IN ('Pendiente', 'Confirmado', 'Reservada', 'Reservado') THEN 1 ELSE 0 END) as reservasActivas,
        SUM(CASE WHEN estado = 'Activa' THEN 1 ELSE 0 END) as reservasEnCurso,
        SUM(CASE WHEN estado = 'Finalizada' THEN 1 ELSE 0 END) as reservasFinalizadas,
        SUM(CASE WHEN estado = 'Cancelada' THEN 1 ELSE 0 END) as reservasCanceladas,
        COALESCE(SUM(montoTotal), 0) as montoTotalReservas,
        SUM(CASE WHEN paymentStatus = 'pending' THEN 1 ELSE 0 END) as reservasPagosPendientes,
        SUM(CASE WHEN paymentStatus = 'approved' THEN 1 ELSE 0 END) as reservasPagadas
      FROM Estancia 
      WHERE tipoEstancia = 'Reserva'
      AND estado IN ('Pendiente', 'Confirmado', 'Reservada', 'Reservado', 'Activa', 'Finalizada', 'Cancelada')
    `;
    
    try {
      const [rows] = await db.execute(query);
      return rows[0];
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error);
      throw error;
    }
  },

  // Buscar reservas por DNI - CORREGIDO LA LÓGICA DE FECHAS
  async getBuscarReservasPorDNI(dni) {
    const query = `
      SELECT 
        e.IDEstancia,
        e.fechEntrada,
        e.fechSalida,
        e.estado,
        e.montoTotal,
        e.montoAdelanto,
        e.paymentStatus,
        h.IDHuesped,
        h.nombres,
        h.apellidos,
        h.telefono,
        h.email,
        GROUP_CONCAT(DISTINCT hab.NumeroHabitacion ORDER BY hab.NumeroHabitacion SEPARATOR ', ') as habitaciones,
        GROUP_CONCAT(DISTINCT hab.IDHabitacion ORDER BY hab.IDHabitacion SEPARATOR ',') as habitacionesIds,
        COALESCE(SUM(DISTINCT p.montoPago), 0) as totalPagado,
        (e.montoTotal - COALESCE(SUM(DISTINCT p.montoPago), 0)) as saldoPendiente
      FROM Estancia e
      LEFT JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
      LEFT JOIN Huesped h ON eh.IDHuesped = h.IDHuesped
      LEFT JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
      LEFT JOIN Habitacion hab ON eha.IDHabitacion = hab.IDHabitacion
      LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
      WHERE h.IDHuesped = ? 
      AND e.tipoEstancia = 'Reserva'
      AND e.estado IN ('Reservada', 'Reservado', 'Confirmado')
      AND CURDATE() BETWEEN DATE(e.fechEntrada) AND DATE(e.fechSalida)
      GROUP BY 
        e.IDEstancia,
        e.fechEntrada,
        e.fechSalida,
        e.estado,
        e.montoTotal,
        e.montoAdelanto,
        e.paymentStatus,
        h.IDHuesped,
        h.nombres,
        h.apellidos,
        h.telefono,
        h.email
      ORDER BY e.fechEntrada ASC
    `;
    
    try {
      const [rows] = await db.execute(query, [dni]);
      return rows;
    } catch (error) {
      console.error('Error buscando reservas por DNI:', error);
      throw error;
    }
  },

  // Hacer check-in de una reserva - MEJORADO
  async hacerCheckIn(idEstancia, montoPago = 0) {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // 1. Verificar que la reserva existe y está en estado válido para check-in
      const [reservaRows] = await connection.execute(
        `SELECT * FROM Estancia 
         WHERE IDEstancia = ? 
         AND estado IN ('Reservada', 'Reservado', 'Confirmado') 
         AND tipoEstancia = 'Reserva'`,
        [idEstancia]
      );
      
      if (reservaRows.length === 0) {
        throw new Error('Reserva no encontrada o no está en estado válido para check-in');
      }
      
      const reserva = reservaRows[0];
      
      // 2. Si hay pago pendiente, registrar el pago
      if (montoPago > 0) {
        await connection.execute(
          'INSERT INTO Pago (montoPago, IDEstancia, fechaPago) VALUES (?, ?, NOW())',
          [montoPago, idEstancia]
        );
      }
      
      // 3. Calcular el total pagado para verificar si se debe cambiar el paymentStatus
      const [pagosResult] = await connection.execute(
        'SELECT COALESCE(SUM(montoPago), 0) as totalPagado FROM Pago WHERE IDEstancia = ?',
        [idEstancia]
      );
      
      const totalPagado = pagosResult[0].totalPagado;
      let paymentStatus = reserva.paymentStatus;
      
      if (totalPagado >= reserva.montoTotal) {
        paymentStatus = 'approved';
      }
      
      // 4. Cambiar estado de la reserva a 'Activa'
      await connection.execute(
        'UPDATE Estancia SET estado = ?, paymentStatus = ? WHERE IDEstancia = ?',
        ['Activa', paymentStatus, idEstancia]
      );
      
      // 5. Cambiar estado de las habitaciones a 'Ocupada' (IDEstado = 2)
      const [habitacionesResult] = await connection.execute(`
        UPDATE Habitacion h
        INNER JOIN EstanciaHabitacion eh ON h.IDHabitacion = eh.IDHabitacion
        SET h.IDEstado = 2
        WHERE eh.IDEstancia = ?
      `, [idEstancia]);
      
      console.log(`Check-in completado - Habitaciones ocupadas: ${habitacionesResult.affectedRows}`);
      
      await connection.commit();
      return { 
        success: true, 
        message: 'Check-in realizado exitosamente',
        habitacionesActualizadas: habitacionesResult.affectedRows,
        totalPagado: totalPagado,
        montoTotal: reserva.montoTotal
      };
      
    } catch (error) {
      await connection.rollback();
      console.error('Error en check-in:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Método para cancelar una reserva - CORREGIDO
  async cancelarReserva(idEstancia, motivo = '') {
    const connection = await db.getConnection();
    
    try {
      await connection.beginTransaction();
      
      // 1. Verificar que la reserva existe y puede ser cancelada
      const [reservaRows] = await connection.execute(
        `SELECT * FROM Estancia 
         WHERE IDEstancia = ? 
         AND estado IN ('Pendiente', 'Confirmado', 'Reservada', 'Reservado') 
         AND tipoEstancia = 'Reserva'`,
        [idEstancia]
      );
      
      if (reservaRows.length === 0) {
        throw new Error('Reserva no encontrada o no puede ser cancelada');
      }
      
      // 2. Cambiar estado de la reserva a 'Cancelada'
      const observacionesCancelacion = motivo ? `CANCELADA: ${motivo}` : 'CANCELADA';
      
      await connection.execute(
        `UPDATE Estancia 
         SET estado = 'Cancelada', 
             observaciones = CASE 
               WHEN observaciones IS NULL OR observaciones = '' 
               THEN ? 
               ELSE CONCAT(observaciones, ' - ', ?) 
             END 
         WHERE IDEstancia = ?`,
        [observacionesCancelacion, observacionesCancelacion, idEstancia]
      );
      
      // 3. Liberar las habitaciones (cambiar estado a Disponible = 1)
      const [habitacionesResult] = await connection.execute(`
        UPDATE Habitacion h
        INNER JOIN EstanciaHabitacion eh ON h.IDHabitacion = eh.IDHabitacion
        SET h.IDEstado = 1
        WHERE eh.IDEstancia = ? 
        AND h.IDEstado IN (2, 3)
      `, [idEstancia]);
      
      console.log(`Reserva ${idEstancia} cancelada - Habitaciones liberadas: ${habitacionesResult.affectedRows}`);
      
      await connection.commit();
      return { 
        success: true, 
        message: 'Reserva cancelada exitosamente',
        habitacionesLiberadas: habitacionesResult.affectedRows
      };
      
    } catch (error) {
      await connection.rollback();
      console.error('Error cancelando reserva:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  // Método para obtener reservas por fecha
  async getReservasPorFecha(fecha) {
    const query = `
      SELECT 
        e.IDEstancia,
        e.fechEntrada,
        e.fechSalida,
        e.estado,
        e.montoTotal,
        e.paymentStatus,
        h.nombres,
        h.apellidos,
        h.telefono,
        GROUP_CONCAT(DISTINCT hab.NumeroHabitacion ORDER BY hab.NumeroHabitacion SEPARATOR ', ') as habitaciones
      FROM Estancia e
      LEFT JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
      LEFT JOIN Huesped h ON eh.IDHuesped = h.IDHuesped
      LEFT JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
      LEFT JOIN Habitacion hab ON eha.IDHabitacion = hab.IDHabitacion
      WHERE e.tipoEstancia = 'Reserva' 
      AND e.estado IN ('Pendiente', 'Confirmado', 'Reservada', 'Reservado', 'Activa')
      AND DATE(e.fechEntrada) = DATE(?)
      GROUP BY e.IDEstancia, h.nombres, h.apellidos, h.telefono, 
               e.fechEntrada, e.fechSalida, e.estado, e.montoTotal, e.paymentStatus
      ORDER BY e.fechEntrada ASC
    `;
    
    try {
      const [rows] = await db.execute(query, [fecha]);
      return rows;
    } catch (error) {
      console.error('Error obteniendo reservas por fecha:', error);
      throw error;
    }
  },

  // Método para obtener reservas pendientes de pago
  async getReservasPendientesPago() {
    const query = `
      SELECT 
        e.IDEstancia,
        e.fechaReserva,
        e.fechEntrada,
        e.fechSalida,
        e.estado,
        e.montoTotal,
        e.paymentStatus,
        h.nombres,
        h.apellidos,
        h.telefono,
        h.email,
        GROUP_CONCAT(DISTINCT hab.NumeroHabitacion ORDER BY hab.NumeroHabitacion SEPARATOR ', ') as habitaciones
      FROM Estancia e
      LEFT JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
      LEFT JOIN Huesped h ON eh.IDHuesped = h.IDHuesped
      LEFT JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
      LEFT JOIN Habitacion hab ON eha.IDHabitacion = hab.IDHabitacion
      WHERE e.tipoEstancia = 'Reserva' 
      AND e.paymentStatus = 'pending'
      AND e.estado IN ('Reservada', 'Reservado', 'Confirmado')
      GROUP BY e.IDEstancia, h.nombres, h.apellidos, h.telefono, h.email,
               e.fechaReserva, e.fechEntrada, e.fechSalida, e.estado, 
               e.montoTotal, e.paymentStatus
      ORDER BY e.fechEntrada ASC
    `;
    
    try {
      const [rows] = await db.execute(query);
      return rows;
    } catch (error) {
      console.error('Error obteniendo reservas pendientes de pago:', error);
      throw error;
    }
  }
};

export default Reserva;