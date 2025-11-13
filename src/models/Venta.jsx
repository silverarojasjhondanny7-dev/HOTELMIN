import pool from '@/utils/db';

const Sale = {
  // Obtener todas las ventas
  async getAllSales() {
    const [rows] = await pool.query(`
      SELECT 
        v.IDVenta,
        v.IDProducto,
        p.nomProducto,
        v.cantidadVendida,
        v.totalVenta,
        v.montoPagado,
        v.fechaVenta,
        v.IDUsuario,
        u.Usuario as vendedor
      FROM Venta v
      JOIN Producto p ON v.IDProducto = p.IDProducto
      JOIN Usuario u ON v.IDUsuario = u.IDUsuario
      ORDER BY v.fechaVenta DESC
    `);
    return rows;
  },

  // Crear nueva venta
  async createSale(saleData) {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Insertar la venta
      const [result] = await connection.query(
        `INSERT INTO Venta (IDProducto, cantidadVendida, totalVenta, montoPagado, IDUsuario) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          saleData.IDProducto,
          saleData.cantidadVendida,
          saleData.totalVenta,
          saleData.montoPagado,
          saleData.IDUsuario
        ]
      );

      await connection.commit();
      return { 
        success: true,
        saleId: result.insertId,
        ...saleData
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // Obtener ventas por usuario
  async getSalesByUser(userId) {
    const [rows] = await pool.query(`
      SELECT 
        v.IDVenta,
        v.IDProducto,
        p.nomProducto,
        v.cantidadVendida,
        v.totalVenta,
        v.montoPagado,
        v.fechaVenta
      FROM Venta v
      JOIN Producto p ON v.IDProducto = p.IDProducto
      WHERE v.IDUsuario = ?
      ORDER BY v.fechaVenta DESC
    `, [userId]);
    return rows;
  },

  // Obtener estadísticas de ventas
  async getSalesStats() {
    const [rows] = await pool.query(`
      SELECT 
        COUNT(*) as totalVentas,
        SUM(totalVenta) as totalIngresos,
        SUM(cantidadVendida) as totalProductosVendidos,
        DATE(fechaVenta) as fecha
      FROM Venta
      GROUP BY DATE(fechaVenta)
      ORDER BY fecha DESC
      LIMIT 30
    `);
    return rows;
  }
};

export default Sale;