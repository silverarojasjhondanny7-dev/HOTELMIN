import pool from '@/utils/db';

const Guest = {
  async getAllGuests() {
    try {
      const [rows] = await pool.query(`
        SELECT DISTINCT
          h.IDHuesped,
          h.tipoDocumento,
          h.nombres,
          h.apellidos,
          h.procedencia,
          h.telefono,
          h.email,
          COUNT(DISTINCT e.IDEstancia) as totalEstancias,
          MAX(e.fechEntrada) as ultimaEstancia,
          MIN(e.fechEntrada) as primeraEstancia
        FROM 
          Huesped h
          INNER JOIN EstanciaHuesped eh ON h.IDHuesped = eh.IDHuesped
          INNER JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
        GROUP BY 
          h.IDHuesped, h.tipoDocumento, h.nombres, h.apellidos, h.procedencia, h.telefono, h.email
        ORDER BY 
          h.apellidos, h.nombres
      `);
      return rows || [];
    } catch (error) {
      console.error('Error en getAllGuests:', error);
      throw error;
    }
  },

  async getGuestById(id) {
    try {
      const [rows] = await pool.query(`
        SELECT 
          h.IDHuesped,
          h.tipoDocumento,
          h.nombres,
          h.apellidos,
          h.procedencia,
          h.telefono,
          h.email
        FROM 
          Huesped h
        WHERE 
          h.IDHuesped = ?
      `, [id]);
      return rows[0];
    } catch (error) {
      console.error('Error en getGuestById:', error);
      throw error;
    }
  },

  async getGuestStays(guestId) {
    try {
      const [rows] = await pool.query(`
        SELECT 
          e.IDEstancia,
          e.tipoEstancia,
          e.fechEntrada,
          e.fechSalida,
          e.estado,
          e.montoTotal,
          e.montoAdelanto,
          e.observaciones,
          e.fechaReserva,
          GROUP_CONCAT(
            CONCAT(hab.NumeroHabitacion, ' (', th.NombreTipo, ')')
            SEPARATOR ', '
          ) as habitaciones,
          COALESCE(SUM(p.montoPago), 0) as totalPagado
        FROM 
          Estancia e
          INNER JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
          LEFT JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
          LEFT JOIN Habitacion hab ON eha.IDHabitacion = hab.IDHabitacion
          LEFT JOIN TipoHabitacion th ON hab.IDTipo = th.IDTipo
          LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
        WHERE 
          eh.IDHuesped = ?
        GROUP BY 
          e.IDEstancia, e.tipoEstancia, e.fechEntrada, e.fechSalida, e.estado, 
          e.montoTotal, e.montoAdelanto, e.observaciones, e.fechaReserva
        ORDER BY 
          e.fechEntrada DESC
      `, [guestId]);
      return rows || [];
    } catch (error) {
      console.error('Error en getGuestStays:', error);
      throw error;
    }
  },

  async getGuestPayments(guestId) {
    try {
      const [rows] = await pool.query(`
        SELECT 
          p.IDPago,
          p.fechaPago,
          p.montoPago,
          p.IDEstancia,
          e.tipoEstancia,
          e.fechEntrada,
          e.fechSalida,
          GROUP_CONCAT(
            CONCAT(hab.NumeroHabitacion, ' (', th.NombreTipo, ')')
            SEPARATOR ', '
          ) as habitaciones
        FROM 
          Pago p
          INNER JOIN Estancia e ON p.IDEstancia = e.IDEstancia
          INNER JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
          LEFT JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
          LEFT JOIN Habitacion hab ON eha.IDHabitacion = hab.IDHabitacion
          LEFT JOIN TipoHabitacion th ON hab.IDTipo = th.IDTipo
        WHERE 
          eh.IDHuesped = ?
        GROUP BY 
          p.IDPago, p.fechaPago, p.montoPago, p.IDEstancia, 
          e.tipoEstancia, e.fechEntrada, e.fechSalida
        ORDER BY 
          p.fechaPago DESC
      `, [guestId]);
      return rows || [];
    } catch (error) {
      console.error('Error en getGuestPayments:', error);
      throw error;
    }
  },

  async getGuestStatistics(guestId) {
    try {
      const [stats] = await pool.query(`
        SELECT 
          COUNT(DISTINCT e.IDEstancia) as totalEstancias,
          COALESCE(SUM(e.montoTotal), 0) as montoTotalEstancias,
          COALESCE(SUM(p.montoPago), 0) as totalPagado,
          COUNT(DISTINCT CASE WHEN e.estado = 'Activa' THEN e.IDEstancia END) as estanciasActivas,
          COUNT(DISTINCT CASE WHEN e.estado = 'Reservada' THEN e.IDEstancia END) as reservasActivas,
          COUNT(DISTINCT CASE WHEN e.estado = 'Finalizada' THEN e.IDEstancia END) as estanciasFinalizadas,
          MIN(e.fechEntrada) as primeraVisita,
          MAX(e.fechEntrada) as ultimaVisita
        FROM 
          Estancia e
          INNER JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
          LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
        WHERE 
          eh.IDHuesped = ?
      `, [guestId]);
      
      return stats[0] || {
        totalEstancias: 0,
        montoTotalEstancias: 0,
        totalPagado: 0,
        estanciasActivas: 0,
        reservasActivas: 0,
        estanciasFinalizadas: 0,
        primeraVisita: null,
        ultimaVisita: null
      };
    } catch (error) {
      console.error('Error en getGuestStatistics:', error);
      throw error;
    }
  },

  async updateGuest(id, guestData) {
    try {
      // Verificar si el huésped existe
      const [guestCheck] = await pool.query(
        'SELECT IDHuesped FROM Huesped WHERE IDHuesped = ?',
        [id]
      );

      if (guestCheck.length === 0) {
        return { success: false, message: 'Huésped no encontrado' };
      }

      // Construir la consulta SQL dinámica
      let updateQuery = 'UPDATE Huesped SET ';
      const updateParams = [];
      
      if (guestData.tipoDocumento !== undefined) {
        updateQuery += 'tipoDocumento = ?, ';
        updateParams.push(guestData.tipoDocumento);
      }
      
      if (guestData.nombres !== undefined) {
        updateQuery += 'nombres = ?, ';
        updateParams.push(guestData.nombres);
      }
      
      if (guestData.apellidos !== undefined) {
        updateQuery += 'apellidos = ?, ';
        updateParams.push(guestData.apellidos);
      }
      
      if (guestData.procedencia !== undefined) {
        updateQuery += 'procedencia = ?, ';
        updateParams.push(guestData.procedencia);
      }
      
      if (guestData.telefono !== undefined) {
        updateQuery += 'telefono = ?, ';
        updateParams.push(guestData.telefono);
      }
      
      if (guestData.email !== undefined) {
        updateQuery += 'email = ?, ';
        updateParams.push(guestData.email);
      }
      
      // Quitar la última coma y espacio
      updateQuery = updateQuery.slice(0, -2);
      
      // Agregar la condición WHERE
      updateQuery += ' WHERE IDHuesped = ?';
      updateParams.push(id);

      await pool.query(updateQuery, updateParams);

      // Obtener los datos actualizados del huésped
      const updatedGuest = await this.getGuestById(id);

      return {
        success: true,
        message: 'Huésped actualizado con éxito',
        guest: updatedGuest
      };
    } catch (error) {
      console.error('Error en updateGuest:', error);
      throw error;
    }
  }
};

export default Guest;