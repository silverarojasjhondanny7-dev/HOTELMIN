import Guest from '@/models/GuestsH';

const guestController = {
  async getGuests(req, res) {
    try {
      const guests = await Guest.getAllGuests();
      
      res.status(200).json({
        success: true,
        guests: guests || []
      });
    } catch (error) {
      console.error('Error en getGuests:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  async getGuestById(req, res) {
    const { id } = req.query;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID del huésped'
        });
      }

      const guest = await Guest.getGuestById(id);

      if (!guest) {
        return res.status(404).json({
          success: false,
          message: 'Huésped no encontrado'
        });
      }

      res.status(200).json({
        success: true,
        guest
      });
    } catch (error) {
      console.error('Error en getGuestById:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async getGuestStays(req, res) {
    const { id } = req.query;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID del huésped'
        });
      }

      const stays = await Guest.getGuestStays(id);

      res.status(200).json({
        success: true,
        stays: stays || []
      });
    } catch (error) {
      console.error('Error en getGuestStays:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async getGuestPayments(req, res) {
    const { id } = req.query;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID del huésped'
        });
      }

      const payments = await Guest.getGuestPayments(id);

      res.status(200).json({
        success: true,
        payments: payments || []
      });
    } catch (error) {
      console.error('Error en getGuestPayments:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async getGuestStatistics(req, res) {
    const { id } = req.query;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID del huésped'
        });
      }

      const stats = await Guest.getGuestStatistics(id);

      res.status(200).json({
        success: true,
        statistics: stats
      });
    } catch (error) {
      console.error('Error en getGuestStatistics:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async updateGuest(req, res) {
    const { id } = req.query;
    const guestData = req.body;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID del huésped'
        });
      }

      // Validaciones básicas
      if (guestData.nombres !== undefined && !guestData.nombres.trim()) {
        return res.status(400).json({
          success: false,
          message: 'El nombre no puede estar vacío'
        });
      }

      if (guestData.apellidos !== undefined && !guestData.apellidos.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Los apellidos no pueden estar vacíos'
        });
      }

      if (guestData.email !== undefined && guestData.email.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(guestData.email)) {
          return res.status(400).json({
            success: false,
            message: 'El formato del email no es válido'
          });
        }
      }

      const result = await Guest.updateGuest(id, guestData);

      if (result.success) {
        res.status(200).json({
          success: true,
          message: 'Huésped actualizado correctamente',
          guest: result.guest
        });
      } else {
        res.status(404).json({
          success: false,
          message: result.message || 'Huésped no encontrado'
        });
      }
    } catch (error) {
      console.error('Error al actualizar huésped:', error);
      
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  }
};

export default guestController;