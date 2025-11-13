import Reports from '@/models/reports';

const reportsController = {
  async getGuestHistory(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const data = await Reports.getGuestHistory(startDate || '1970-01-01', endDate || new Date().toISOString());
      
      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      console.error('Error en getGuestHistory:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener el historial de huéspedes',
        error: error.message
      });
    }
  },

  async getRevenueReport(req, res) {
    try {
      const { startDate, endDate } = req.query;
      const data = await Reports.getRevenueReport(startDate || '1970-01-01', endDate || new Date().toISOString());
      
      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      console.error('Error en getRevenueReport:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener el reporte de ingresos',
        error: error.message
      });
    }
  }
};

export default reportsController;