// controllers/roomTypeController.js
import RoomType from '@/models/RoomType';

const roomTypeController = {
  async getRoomTypes(req, res) {
    try {
      const types = await RoomType.getAll();
      
      res.status(200).json({ 
        success: true, 
        types 
      });
    } catch (error) {
      console.error('Error en getRoomTypes:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  async createRoomType(req, res) {
    try {
      const { NombreTipo, Descripcion, Capacidad } = req.body;
      
      if (!NombreTipo) {
        return res.status(400).json({
          success: false,
          message: 'El nombre del tipo de habitación es obligatorio'
        });
      }
      
      const newType = await RoomType.create({
        NombreTipo,
        Descripcion,
        Capacidad
      });
      
      res.status(201).json({
        success: true,
        type: newType,
        message: 'Tipo de habitación creado correctamente'
      });
    } catch (error) {
      console.error('Error en createRoomType:', error);
      res.status(500).json({
        success: false,
        message: 'Error al crear el tipo de habitación',
        error: error.message
      });
    }
  }
};

export default roomTypeController;