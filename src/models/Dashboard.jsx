import pool from '@/utils/db';

const Dashboard = {
  async getGeneralStats() {
    try {
      const [stats] = await pool.query(`
        SELECT 
          (SELECT COUNT(*) FROM Habitacion) AS totalRooms,
          (SELECT COUNT(*) FROM Habitacion WHERE IDEstado = 1) AS availableRooms,
          (SELECT COUNT(*) FROM Habitacion WHERE IDEstado = 2) AS occupiedRooms,
          (SELECT COUNT(*) FROM Habitacion WHERE IDEstado = 3) AS maintenanceRooms,
          (SELECT COUNT(*) FROM Estancia WHERE estado = 'Activa') AS activeStays,
          (SELECT COUNT(*) FROM Huesped) AS totalGuests,
          (SELECT IFNULL(SUM(montoPago), 0) FROM Pago WHERE DATE(fechaPago) = CURDATE()) AS todayRevenue,
          (SELECT IFNULL(SUM(montoPago), 0) FROM Pago WHERE YEAR(fechaPago) = YEAR(CURDATE()) AND MONTH(fechaPago) = MONTH(CURDATE())) AS monthlyRevenue,
          (SELECT IFNULL(SUM(montoPago), 0) FROM Pago WHERE YEAR(fechaPago) = YEAR(CURDATE())) AS yearlyRevenue,
          (SELECT ROUND(
              (SELECT COUNT(*) FROM Habitacion WHERE IDEstado = 2) / 
              (SELECT COUNT(*) FROM Habitacion) * 100, 2
           )) AS currentOccupancyRate
      `);
      
      return stats[0];
    } catch (error) {
      console.error('Error en getGeneralStats:', error);
      throw error;
    }
  },

  async getRoomOccupancyData() {
    try {
      // Datos de ocupación
      const [occupancy] = await pool.query(`
        SELECT 
          t.NombreTipo,
          t.Capacidad,
          COUNT(h.IDHabitacion) AS total,
          SUM(CASE WHEN h.IDEstado = 1 THEN 1 ELSE 0 END) AS available,
          SUM(CASE WHEN h.IDEstado = 2 THEN 1 ELSE 0 END) AS occupied,
          SUM(CASE WHEN h.IDEstado = 3 THEN 1 ELSE 0 END) AS maintenance,
          ROUND(SUM(CASE WHEN h.IDEstado = 2 THEN 1 ELSE 0 END) / COUNT(h.IDHabitacion) * 100, 2) AS occupancyRate,
          AVG(h.Precio) AS averagePrice
        FROM TipoHabitacion t
        LEFT JOIN Habitacion h ON t.IDTipo = h.IDTipo
        GROUP BY t.IDTipo
        ORDER BY occupancyRate DESC
      `);
      
      return occupancy;
    } catch (error) {
      console.error('Error en getRoomOccupancyData:', error);
      throw error;
    }
  },

  async getMonthlyRevenueTrends() {
    try {
      // Tendencias de ingresos mensuales para el año actual y anterior
      const [revenue] = await pool.query(`
        SELECT 
          YEAR(fechaPago) AS year,
          MONTH(fechaPago) AS month,
          MONTHNAME(fechaPago) AS monthName,
          SUM(montoPago) AS monthlyRevenue
        FROM Pago
        WHERE fechaPago >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)
        GROUP BY YEAR(fechaPago), MONTH(fechaPago), MONTHNAME(fechaPago)
        ORDER BY year ASC, month ASC
      `);
      
      return revenue;
    } catch (error) {
      console.error('Error en getMonthlyRevenueTrends:', error);
      throw error;
    }
  },

  async getDailyRevenueTrends(days = 30) {
    try {
      // Tendencias de ingresos diarios
      const [revenue] = await pool.query(`
        SELECT 
          DATE(fechaPago) AS date,
          SUM(montoPago) AS dailyRevenue
        FROM Pago
        WHERE fechaPago >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
        GROUP BY DATE(fechaPago)
        ORDER BY date ASC
      `, [days]);
      
      return revenue;
    } catch (error) {
      console.error('Error en getDailyRevenueTrends:', error);
      throw error;
    }
  },

  async getActiveStaysTrend() {
    try {
      // Tendencia de estancias activas por día en los últimos 30 días
      const [staysTrend] = await pool.query(`
        SELECT 
          DATE(fechEntrada) AS date,
          COUNT(*) AS stayCount
        FROM Estancia
        WHERE fechEntrada >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
        GROUP BY DATE(fechEntrada)
        ORDER BY date ASC
      `);
      
      return staysTrend;
    } catch (error) {
      console.error('Error en getActiveStaysTrend:', error);
      throw error;
    }
  },

  async getRecentBookings(limit = 5) {
    try {
      // Reservas recientes con más detalles
      const [bookings] = await pool.query(`
        SELECT 
          e.IDEstancia,
          GROUP_CONCAT(CONCAT(h.nombres, ' ', h.apellidos) SEPARATOR ', ') AS guests,
          COUNT(DISTINCT eh.IDHuesped) AS guestCount,
          GROUP_CONCAT(ha.NumeroHabitacion SEPARATOR ', ') AS rooms,
          e.fechEntrada,
          e.fechSalida,
          DATEDIFF(IFNULL(e.fechSalida, CURDATE()), e.fechEntrada) AS stayDuration,
          SUM(p.montoPago) AS totalPaid
        FROM Estancia e
        JOIN EstanciaHuesped eh ON e.IDEstancia = eh.IDEstancia
        JOIN Huesped h ON eh.IDHuesped = h.IDHuesped
        LEFT JOIN EstanciaHabitacion eha ON e.IDEstancia = eha.IDEstancia
        LEFT JOIN Habitacion ha ON eha.IDHabitacion = ha.IDHabitacion
        LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
        WHERE e.estado = 'Activa'
        GROUP BY e.IDEstancia
        ORDER BY e.fechEntrada DESC
        LIMIT ?
      `, [limit]);
      
      return bookings;
    } catch (error) {
      console.error('Error en getRecentBookings:', error);
      throw error;
    }
  },

  async getRoomTypePerformance() {
    try {
      // Rendimiento por tipo de habitación (ingresos, estancia promedio, etc.)
      const [performance] = await pool.query(`
        SELECT 
          t.NombreTipo,
          t.Capacidad,
          COUNT(DISTINCT e.IDEstancia) AS bookings,
          SUM(p.montoPago) AS revenue,
          AVG(DATEDIFF(IFNULL(e.fechSalida, CURDATE()), e.fechEntrada)) AS avgStayDuration,
          AVG(p.montoPago) AS avgRevenue
        FROM TipoHabitacion t
        JOIN Habitacion h ON t.IDTipo = h.IDTipo
        JOIN EstanciaHabitacion eh ON h.IDHabitacion = eh.IDHabitacion
        JOIN Estancia e ON eh.IDEstancia = e.IDEstancia
        LEFT JOIN Pago p ON e.IDEstancia = p.IDEstancia
        WHERE p.fechaPago >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
        GROUP BY t.IDTipo
        ORDER BY revenue DESC
      `);
      
      return performance;
    } catch (error) {
      console.error('Error en getRoomTypePerformance:', error);
      throw error;
    }
  },
  
  async getOccupancyByDayOfWeek() {
    try {
      // Ocupación por día de la semana
      const [occupancy] = await pool.query(`
        SELECT 
          DAYNAME(e.fechEntrada) AS dayOfWeek,
          COUNT(*) AS checkIns,
          DAYOFWEEK(e.fechEntrada) AS dayNumber
        FROM Estancia e
        WHERE e.fechEntrada >= DATE_SUB(CURDATE(), INTERVAL 90 DAY)
        GROUP BY DAYOFWEEK(e.fechEntrada), DAYNAME(e.fechEntrada)
        ORDER BY dayNumber
      `);
      
      return occupancy;
    } catch (error) {
      console.error('Error en getOccupancyByDayOfWeek:', error);
      throw error;
    }
  }
};

export default Dashboard;