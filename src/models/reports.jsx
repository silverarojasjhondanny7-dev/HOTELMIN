import pool from '@/utils/db';

const Reports = {
  async getGuestHistory(startDate, endDate) {
    try {
      const [guests] = await pool.query(`
        SELECT 
          h.IDHuesped,
          h.tipoDocumento,
          h.nombres,
          h.apellidos,
          h.procedencia,
          COUNT(e.IDEstancia) AS totalStays,
          MIN(e.fechEntrada) AS firstStay,
          MAX(e.fechEntrada) AS lastStay,
          SUM(DATEDIFF(IFNULL(e.fechSalida, CURDATE()), e.fechEntrada)) AS totalNights,
          SUM(p.montoPago) AS totalSpent
        FROM Huesped h
        JOIN EstanciaHuesped eh ON h.IDHuesped = eh.IDHuesped
        JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
        LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
        WHERE e.fechEntrada BETWEEN ? AND ?
        GROUP BY h.IDHuesped
        ORDER BY lastStay DESC
      `, [startDate, endDate]);
      
      return guests;
    } catch (error) {
      console.error('Error en getGuestHistory:', error);
      throw error;
    }
  },

  async getRevenueReport(startDate, endDate) {
    try {
      const [revenue] = await pool.query(`
        SELECT 
          DATE(p.fechaPago) AS paymentDate,
          COUNT(p.IDPago) AS transactions,
          SUM(p.montoPago) AS dailyRevenue,
          e.IDEstancia,
          GROUP_CONCAT(DISTINCT CONCAT(ha.NumeroHabitacion, ' (', t.NombreTipo, ')')) AS rooms,
          GROUP_CONCAT(DISTINCT CONCAT(hu.nombres, ' ', hu.apellidos)) AS guests
        FROM Pago p
        JOIN Estancia e ON p.IDEstancia = e.IDEstancia
        JOIN EstanciaHabitacion eh ON e.IDEstancia = eh.IDEstancia
        JOIN Habitacion ha ON eh.IDHabitacion = ha.IDHabitacion
        JOIN TipoHabitacion t ON ha.IDTipo = t.IDTipo
        JOIN EstanciaHuesped ehu ON e.IDEstancia = ehu.IDEstancia
        JOIN Huesped hu ON ehu.IDHuesped = hu.IDHuesped
        WHERE p.fechaPago BETWEEN ? AND ?
        GROUP BY DATE(p.fechaPago), e.IDEstancia
        ORDER BY paymentDate DESC
      `, [startDate, endDate]);
      
      return revenue;
    } catch (error) {
      console.error('Error en getRevenueReport:', error);
      throw error;
    }
  }
};

export default Reports;