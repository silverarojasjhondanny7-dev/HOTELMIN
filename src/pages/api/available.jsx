import reservationController from '@/controllers/reservarController';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Método no permitido' });
  }

  try {
    const { floorId, startDate, endDate } = req.query;
    
    if (!floorId || !startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Se requieren floorId, startDate y endDate'
      });
    }

    // Validar fechas
    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({
        success: false,
        message: 'La fecha de fin debe ser posterior a la de inicio'
      });
    }

    const result = await reservationController.getAvailableRooms(req, res);
    
    // Si el controlador ya envió la respuesta, no necesitamos hacer nada más
    if (!res.headersSent) {
      res.status(200).json(result);
    }
  } catch (error) {
    console.error('Error fetching available rooms:', error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error al obtener habitaciones disponibles',
        error: error.message
      });
    }
  }
}