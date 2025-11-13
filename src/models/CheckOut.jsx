// ===== MODELS/CHECKOUT.JS =====
import pool from '@/utils/db';

const CheckOut = {
  async getOccupiedRooms() {
    try {
      const [rows] = await pool.query(`
        SELECT h.IDHabitacion, h.NumeroHabitacion, t.NombreTipo, t.Capacidad, h.Precio,
               p.NumeroPiso, e.IDEstancia, e.fechEntrada, e.fechSalida, e.tipoEstancia,
               GROUP_CONCAT(hu.nombres, ' ', hu.apellidos) as huespedes
        FROM Habitacion h
        JOIN TipoHabitacion t ON h.IDTipo = t.IDTipo
        JOIN Piso p ON h.IDPiso = p.IDPiso
        JOIN EstanciaHabitacion eh ON h.IDHabitacion = eh.IDHabitacion
        JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
        JOIN EstanciaHuesped ehu ON e.IDEstancia = ehu.IDEstancia
        JOIN Huesped hu ON ehu.IDHuesped = hu.IDHuesped
        WHERE h.IDEstado = 2 -- Ocupada
        AND e.estado = 'Activa'
        GROUP BY h.IDHabitacion, e.IDEstancia
        ORDER BY p.NumeroPiso, h.NumeroHabitacion ASC
      `);
      return rows || [];
    } catch (error) {
      console.error('Error en getOccupiedRooms:', error);
      throw error;
    }
  },

  async getOccupiedRoomsByFloor(floorId) {
    try {
      const [rows] = await pool.query(`
        SELECT h.IDHabitacion, h.NumeroHabitacion, t.NombreTipo, t.Capacidad, h.Precio,
               t.Descripcion, p.NumeroPiso, e.IDEstancia, e.fechEntrada, e.fechSalida,
               e.tipoEstancia, GROUP_CONCAT(hu.nombres, ' ', hu.apellidos) as huespedes
        FROM Habitacion h
        JOIN TipoHabitacion t ON h.IDTipo = t.IDTipo
        JOIN Piso p ON h.IDPiso = p.IDPiso
        JOIN EstanciaHabitacion eh ON h.IDHabitacion = eh.IDHabitacion
        JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
        JOIN EstanciaHuesped ehu ON e.IDEstancia = ehu.IDEstancia
        JOIN Huesped hu ON ehu.IDHuesped = hu.IDHuesped
        WHERE h.IDEstado = 2 -- Ocupada
        AND h.IDPiso = ?
        AND e.estado = 'Activa'
        GROUP BY h.IDHabitacion, e.IDEstancia
        ORDER BY h.NumeroHabitacion ASC
      `, [floorId]);
      
      return rows.map(room => ({
        ...room,
        Estado: 'Ocupada' 
      })) || [];
    } catch (error) {
      console.error('Error en getOccupiedRoomsByFloor:', error);
      throw error;
    }
  },

  async processCheckOut(checkOutData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      
      const { roomId, estanciaId, forceEarlyCheckOut = false } = checkOutData;

      // Verificar si es un check-out anticipado
      const [estancia] = await connection.query(
        'SELECT fechEntrada, fechSalida, tipoEstancia FROM Estancia WHERE IDEstancia = ?',
        [estanciaId]
      );

      if (estancia.length === 0) {
        throw new Error('Estancia no encontrada');
      }

      const { fechEntrada, fechSalida, tipoEstancia } = estancia[0];
      const now = new Date();

      // Solo verificar para alquileres (no reservas)
      if (tipoEstancia === 'Alquiler' && !fechSalida && !forceEarlyCheckOut) {
        const entradaDate = new Date(fechEntrada);
        const diffHours = Math.abs(now - entradaDate) / (1000 * 60 * 60);

        if (diffHours < 24) {
          throw new Error('CHECKOUT_ANTICIPADO');
        }
      }

      // 1. Actualizar la estancia como finalizada
      await connection.query(
        'UPDATE Estancia SET fechSalida = NOW(), estado = "Finalizada" WHERE IDEstancia = ?',
        [estanciaId]
      );

      // 2. Actualizar estado de la habitación a "Disponible"
      await connection.query(
        'UPDATE Habitacion SET IDEstado = 1 WHERE IDHabitacion = ?',
        [roomId]
      );

      await connection.commit();

      return {
        success: true,
        estanciaId,
        roomId
      };
    } catch (error) {
      await connection.rollback();
      console.error('Error en processCheckOut:', error);
      throw error;
    } finally {
      connection.release();
    }
  },

  async checkAndReleaseExpiredRooms() {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Obtener estancias que han expirado pero aún están activas
      const [expiredStays] = await connection.query(`
        SELECT e.IDEstancia, eh.IDHabitacion, e.tipoEstancia, e.fechEntrada, e.fechSalida
        FROM Estancia e
        JOIN EstanciaHabitacion eh ON e.IDEstancia = eh.IDEstancia
        WHERE e.estado = 'Activa'
        AND (
          -- Para alquileres: si tienen fechSalida definida y ya pasó
          (e.tipoEstancia = 'Alquiler' AND e.fechSalida IS NOT NULL AND e.fechSalida < NOW()) OR
          -- Para reservas: si la fecha de entrada es de un día anterior (no el mismo día)
          (e.tipoEstancia = 'Reserva' AND DATE(e.fechEntrada) < CURDATE())
        )
      `);

      const results = [];

      // Procesar cada estancia expirada
      for (const stay of expiredStays) {
        try {
          // Validación adicional para reservas
          if (stay.tipoEstancia === 'Reserva') {
            const fechaEntrada = new Date(stay.fechEntrada);
            const hoy = new Date();
            
            // Solo liberar si la fecha de entrada es de un día anterior al actual
            if (fechaEntrada.toDateString() === hoy.toDateString()) {
              // Si es el mismo día, no liberar aún
              continue;
            }
          }

          // Finalizar la estancia
          await connection.query(
            'UPDATE Estancia SET fechSalida = NOW(), estado = "Finalizada" WHERE IDEstancia = ?',
            [stay.IDEstancia]
          );

          // Liberar la habitación
          await connection.query(
            'UPDATE Habitacion SET IDEstado = 1 WHERE IDHabitacion = ?',
            [stay.IDHabitacion]
          );

          results.push({
            estanciaId: stay.IDEstancia,
            roomId: stay.IDHabitacion,
            tipoEstancia: stay.tipoEstancia,
            success: true,
            timestamp: new Date()
          });
        } catch (error) {
          results.push({
            estanciaId: stay.IDEstancia,
            roomId: stay.IDHabitacion,
            tipoEstancia: stay.tipoEstancia,
            success: false,
            error: error.message,
            timestamp: new Date()
          });
        }
      }

      await connection.commit();
      return results;
    } catch (error) {
      await connection.rollback();
      console.error('Error en checkAndReleaseExpiredRooms:', error);
      throw error;
    } finally {
      connection.release();
    }
  }
};

export default CheckOut;