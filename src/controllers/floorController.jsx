import Floor from '@/models/Floor';
import validator from 'validator';

const floorController = {
  async getFloors(req, res) {
    try {
      const floors = await Floor.getAllFloors();
      if (!floors) {
        return res.status(500).json({ 
          success: false, 
          message: 'No se pudieron obtener los pisos' 
        });
      }

      res.status(200).json({ 
        success: true, 
        floors: floors || [] // Asegurar que siempre devuelva un array
      });
    } catch (error) {
      console.error('Error en getFloors:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error interno del servidor',
        error: error.message,
        stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
      });
    }
  },

  async getFloorById(req, res) {
    const { id } = req.query;

    try {
      const floor = await Floor.getFloorById(id);

      if (!floor) {
        return res.status(404).json({ 
          success: false, 
          message: 'Piso no encontrado' 
        });
      }

      res.status(200).json({ 
        success: true, 
        floor 
      });
    } catch (error) {
      console.error('Error al obtener piso:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error en el servidor', 
        error: error.message 
      });
    }
  },

  async addFloor(req, res) {
    const floorData = req.body;

    try {
      if (floorData.NumeroPiso === undefined && floorData.NumeroPiso !== 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'El número de piso es obligatorio' 
        });
      }

      const floorNumberStr = String(floorData.NumeroPiso);
      if (!validator.isNumeric(floorNumberStr)) {
        return res.status(400).json({ 
          success: false, 
          message: 'El número de piso debe ser un valor numérico' 
        });
      }

      floorData.NumeroPiso = parseInt(floorData.NumeroPiso);

      if (floorData.NumeroPiso < 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'El número de piso debe ser un valor positivo o cero' 
        });
      }

      const result = await Floor.addFloor(floorData);
      
      res.status(201).json({ 
        success: true, 
        floor: result.floor 
      });
    } catch (error) {
      console.error('Error al agregar piso:', error);
      
      if (error.message.includes('ya existe')) {
        return res.status(409).json({ 
          success: false, 
          message: 'El número de piso ya existe' 
        });
      }

      res.status(500).json({ 
        success: false, 
        message: 'Error en el servidor', 
        error: error.message 
      });
    }
  },

  async updateFloor(req, res) {
    const { id } = req.query;
    const floorData = req.body;

    try {
      if (floorData.NumeroPiso === undefined && floorData.NumeroPiso !== 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'El número de piso es obligatorio' 
        });
      }

      if (!validator.isNumeric(String(floorData.NumeroPiso))) {
        return res.status(400).json({ 
          success: false, 
          message: 'El número de piso debe ser un valor numérico' 
        });
      }

      floorData.NumeroPiso = parseInt(floorData.NumeroPiso);

      if (floorData.NumeroPiso < 0) {
        return res.status(400).json({ 
          success: false, 
          message: 'El número de piso debe ser un valor positivo o cero' 
        });
      }

      const result = await Floor.updateFloor(id, floorData);

      if (result.success) {
        res.status(200).json({ 
          success: true, 
          message: 'Piso actualizado correctamente',
          floor: result.floor
        });
      } else {
        res.status(404).json({ 
          success: false, 
          message: 'Piso no encontrado' 
        });
      }
    } catch (error) {
      console.error('Error al actualizar piso:', error);
      
      if (error.message.includes('ya existe')) {
        return res.status(409).json({ 
          success: false, 
          message: 'El número de piso ya existe' 
        });
      }

      res.status(500).json({ 
        success: false, 
        message: 'Error en el servidor', 
        error: error.message 
      });
    }
  },

  async deleteFloor(req, res) {
    const { id } = req.query;

    try {
      const result = await Floor.deleteFloor(id);

      if (result.success) {
        res.status(200).json({ 
          success: true, 
          message: 'Piso eliminado correctamente' 
        });
      } else {
        res.status(404).json({ 
          success: false, 
          message: 'Piso no encontrado' 
        });
      }
    } catch (error) {
      console.error('Error al eliminar piso:', error);
      
      if (error.message.includes('tiene habitaciones')) {
        return res.status(400).json({ 
          success: false, 
          message: 'No se puede eliminar el piso porque tiene habitaciones asignadas' 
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

export default floorController;