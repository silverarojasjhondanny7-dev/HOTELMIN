// pages/api/dashboard-ai.js
import dashboardAIService from '@/services/dashboardAIService';

export default async function handler(req, res) {
  // Solo permitir POST
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      success: false, 
      message: 'Método no permitido' 
    });
  }

  try {
    const { prompt } = req.body;

    // Validar que venga el prompt
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Por favor proporciona una instrucción válida'
      });
    }

    // Validar longitud del prompt
    if (prompt.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'La instrucción es demasiado larga. Máximo 500 caracteres.'
      });
    }

    console.log('🚀 Nueva solicitud de dashboard:', prompt);

    // Generar el dashboard
    const result = await dashboardAIService.generateDashboard(prompt);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Log de éxito
    console.log('✅ Dashboard generado exitosamente');

    return res.status(200).json({
      success: true,
      data: result.data,
      message: 'Dashboard generado correctamente'
    });

  } catch (error) {
    console.error('❌ Error en API dashboard-ai:', error);
    
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor al generar el dashboard',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
}