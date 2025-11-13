// controllers/dashboardAIController.js
import dashboardAIService from '@/services/dashboardAIService';

const dashboardAIController = {
  async generateChart(req, res) {
    try {
      const { prompt } = req.body;
      
      if (!prompt || prompt.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Por favor proporciona una instrucción para generar el dashboard'
        });
      }
      
      // Validar longitud del prompt
      if (prompt.length > 500) {
        return res.status(400).json({
          success: false,
          message: 'La instrucción es demasiado larga. Máximo 500 caracteres.'
        });
      }
      
      const result = await dashboardAIService.generateDashboard(prompt);
      
      if (!result.success) {
        return res.status(400).json(result);
      }
      
      res.status(200).json({
        success: true,
        message: 'Dashboard generado exitosamente',
        data: result.chartConfig,
        meta: {
          sqlUsed: result.sqlUsed,
          dataCount: result.dataCount
        }
      });
      
    } catch (error) {
      console.error('Error en generateChart:', error);
      res.status(500).json({
        success: false,
        message: 'Error al generar el dashboard',
        error: error.message
      });
    }
  }
};

export default dashboardAIController;