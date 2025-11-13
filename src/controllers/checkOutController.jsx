// ===== CONTROLLERS/CHECKOUTCONTROLLER.JS =====
import CheckOut from '@/models/CheckOut';

const checkOutController = {
  async getOccupiedRooms(req, res) {
    try {
      // Primero verificamos y liberamos habitaciones expiradas
      await CheckOut.checkAndReleaseExpiredRooms();
      
      // Luego obtenemos las habitaciones ocupadas
      const rooms = await CheckOut.getOccupiedRooms();
      res.status(200).json({ success: true, rooms });
    } catch (error) {
      console.error('Error en getOccupiedRooms:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al obtener habitaciones ocupadas',
        error: error.message 
      });
    }
  },

  async getOccupiedRoomsByFloor(req, res) {
    const { floorId } = req.query;
    
    if (!floorId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Se requiere el ID del piso' 
      });
    }

    try {
      // Primero verificamos y liberamos habitaciones expiradas
      await CheckOut.checkAndReleaseExpiredRooms();
      
      // Luego obtenemos las habitaciones ocupadas por piso
      const rooms = await CheckOut.getOccupiedRoomsByFloor(floorId);
      res.status(200).json({ success: true, rooms });
    } catch (error) {
      console.error('Error en getOccupiedRoomsByFloor:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al obtener habitaciones ocupadas por piso',
        error: error.message 
      });
    }
  },

  async processCheckOut(req, res) {
    const { roomId, estanciaId, forceEarlyCheckOut } = req.body;

    if (!roomId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Se requiere el ID de la habitación' 
      });
    }

    if (!estanciaId) {
      return res.status(400).json({ 
        success: false, 
        message: 'Se requiere el ID de la estancia' 
      });
    }

    try {
      const result = await CheckOut.processCheckOut({ 
        roomId, 
        estanciaId, 
        forceEarlyCheckOut: forceEarlyCheckOut === 'true' 
      });
      
      res.status(200).json({ 
        success: true, 
        message: 'Check-out realizado con éxito',
        roomId: result.roomId,
        estanciaId: result.estanciaId
      });
    } catch (error) {
      console.error('Error en processCheckOut:', error);
      
      if (error.message === 'CHECKOUT_ANTICIPADO') {
        return res.status(400).json({ 
          success: false, 
          message: 'La habitación no ha cumplido el tiempo mínimo de estancia (24 horas). ¿Desea forzar el check-out?',
          errorCode: 'EARLY_CHECKOUT'
        });
      }
      
      res.status(500).json({ 
        success: false, 
        message: 'Error al realizar el check-out',
        error: error.message 
      });
    }
  },

  async releaseExpiredRooms(req, res) {
    try {
      const results = await CheckOut.checkAndReleaseExpiredRooms();
      res.status(200).json({ 
        success: true, 
        message: 'Proceso de liberación automática completado',
        results 
      });
    } catch (error) {
      console.error('Error en releaseExpiredRooms:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al liberar habitaciones expiradas',
        error: error.message 
      });
    }
  }
};

export default checkOutController;