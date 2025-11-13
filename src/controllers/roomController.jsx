import Room from '@/models/Room';
import validator from 'validator';

const roomController = {
  async getRooms(req, res) {
    try {
      const rooms = await Room.getAllRooms();
      
      res.status(200).json({
        success: true,
        rooms: rooms || []
      });
    } catch (error) {
      console.error('Error en getRooms:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  async getRoomsByFloor(req, res) {
    const { floorId } = req.query;

    try {
      if (!floorId) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID del piso'
        });
      }

      const rooms = await Room.getRoomsByFloor(floorId);
      
      res.status(200).json({
        success: true,
        rooms: rooms || []
      });
    } catch (error) {
      console.error('Error en getRoomsByFloor:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  async getRoomById(req, res) {
    const { id } = req.query;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la habitación'
        });
      }

      const room = await Room.getRoomById(id);

      if (!room) {
        return res.status(404).json({
          success: false,
          message: 'Habitación no encontrada'
        });
      }

      res.status(200).json({
        success: true,
        room
      });
    } catch (error) {
      console.error('Error en getRoomById:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async addRoom(req, res) {
    const roomData = req.body;

    try {
      // Validaciones básicas
      if (!roomData.NumeroHabitacion || !roomData.IDPiso || !roomData.IDTipo) {
        return res.status(400).json({
          success: false,
          message: 'Faltan datos obligatorios (número de habitación, piso o tipo)'
        });
      }

      // Validar que el precio sea un número
      if (isNaN(roomData.Precio)) {
        return res.status(400).json({
          success: false,
          message: 'El precio debe ser un valor numérico'
        });
      }

      const result = await Room.addRoom(roomData);
      
      res.status(201).json({
        success: true,
        room: result.room
      });
    } catch (error) {
      console.error('Error al agregar habitación:', error);
      
      if (error.message.includes('ya existe')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async updateRoom(req, res) {
    const { id } = req.query;
    const roomData = req.body;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la habitación'
        });
      }

      // Validar que el número de habitación esté presente si se va a actualizar
      if (roomData.NumeroHabitacion !== undefined && !roomData.NumeroHabitacion.trim()) {
        return res.status(400).json({
          success: false,
          message: 'El número de habitación no puede estar vacío'
        });
      }

      // Validar que el precio sea un número si se va a actualizar
      if (roomData.Precio !== undefined && isNaN(roomData.Precio)) {
        return res.status(400).json({
          success: false,
          message: 'El precio debe ser un valor numérico'
        });
      }

      const result = await Room.updateRoom(id, roomData);

      if (result.success) {
        res.status(200).json({
          success: true,
          message: 'Habitación actualizada correctamente',
          room: result.room
        });
      } else {
        res.status(404).json({
          success: false,
          message: result.message || 'Habitación no encontrada'
        });
      }
    } catch (error) {
      console.error('Error al actualizar habitación:', error);
      
      if (error.message.includes('ya existe')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async deleteRoom(req, res) {
    const { id } = req.query;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la habitación'
        });
      }

      const result = await Room.deleteRoom(id);

      if (result.success) {
        res.status(200).json({
          success: true,
          message: 'Habitación eliminada correctamente'
        });
      } else {
        res.status(404).json({
          success: false,
          message: 'Habitación no encontrada'
        });
      }
    } catch (error) {
      console.error('Error al eliminar habitación:', error);
      
      if (error.message.includes('tiene estancias')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  }
};

export default roomController;