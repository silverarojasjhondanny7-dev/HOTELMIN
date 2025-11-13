import Dashboard from '@/models/Dashboard';

const dashboardController = {
  async getDashboardData(req, res) {
    try {
      const [
        generalStats, 
        occupancyData, 
        monthlyRevenueTrends,
        dailyRevenueTrends, 
        activeStaysTrend,
        recentBookings, 
        roomTypePerformance,
        occupancyByDayOfWeek
      ] = await Promise.all([
        Dashboard.getGeneralStats(),
        Dashboard.getRoomOccupancyData(),
        Dashboard.getMonthlyRevenueTrends(),
        Dashboard.getDailyRevenueTrends(),
        Dashboard.getActiveStaysTrend(),
        Dashboard.getRecentBookings(),
        Dashboard.getRoomTypePerformance(),
        Dashboard.getOccupancyByDayOfWeek()
      ]);

      res.status(200).json({
        success: true,
        data: {
          generalStats,
          occupancyData,
          monthlyRevenueTrends,
          dailyRevenueTrends,
          activeStaysTrend,
          recentBookings,
          roomTypePerformance,
          occupancyByDayOfWeek
        }
      });
    } catch (error) {
      console.error('Error en getDashboardData:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener los datos del dashboard',
        error: error.message
      });
    }
  }
};

export default dashboardController;