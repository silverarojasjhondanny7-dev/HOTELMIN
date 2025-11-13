import CheckIn from '@/models/CheckIn';

const checkInController = {
  async getAvailableRooms(req, res) {
    try {
      const rooms = await CheckIn.getAvailableRooms();
      res.status(200).json({ success: true, rooms });
    } catch (error) {
      console.error('Error en getAvailableRooms:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al obtener habitaciones disponibles',
        error: error.message 
      });
    }
  },

  async getGuests(req, res) {
    try {
      const guests = await CheckIn.getGuests();
      res.status(200).json({ success: true, guests });
    } catch (error) {
      console.error('Error en getGuests:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al obtener huéspedes',
        error: error.message 
      });
    }
  },

  async createCheckIn(req, res) {
    const { guestIds, roomIds } = req.body;

    try {
      // Validaciones básicas
      if (!guestIds || guestIds.length === 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'Se requiere al menos un huésped' 
        });
      }

      if (!roomIds || roomIds.length === 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'Se requiere al menos una habitación' 
        });
      }

      const result = await CheckIn.createCheckIn({ guestIds, roomIds });
      
      res.status(201).json({ 
        success: true, 
        message: 'Check-in realizado con éxito',
        estanciaId: result.estanciaId
      });
    } catch (error) {
      console.error('Error en createCheckIn:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al realizar el check-in',
        error: error.message 
      });
    }
  }
};

export default checkInController;