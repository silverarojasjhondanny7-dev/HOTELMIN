// controllers/reservasController.js
import Reserva from '@/models/Reservas';

const reservasController = {
  async getReservas(req, res) {
    try {
      const reservas = await Reserva.getAllReservas();
      
      res.status(200).json({
        success: true,
        reservas: reservas || []
      });
    } catch (error) {
      console.error('Error en getReservas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  async getReservaById(req, res) {
    const { id } = req.query;

    try {
      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la reserva'
        });
      }

      const reserva = await Reserva.getReservaById(id);

      if (!reserva) {
        return res.status(404).json({
          success: false,
          message: 'Reserva no encontrada'
        });
      }

      res.status(200).json({
        success: true,
        reserva
      });
    } catch (error) {
      console.error('Error en getReservaById:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async getReservasStatistics(req, res) {
    try {
      const statistics = await Reserva.getReservasStatistics();

      res.status(200).json({
        success: true,
        statistics
      });
    } catch (error) {
      console.error('Error en getReservasStatistics:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  // Buscar reservas por DNI
  async buscarReservasPorDNI(req, res) {
    const { dni } = req.query;
    
    try {
      if (!dni) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el DNI del huésped'
        });
      }
      
      const reservas = await Reserva.getBuscarReservasPorDNI(dni);
      
      res.status(200).json({
        success: true,
        reservas: reservas || [],
        message: reservas.length > 0 ? 'Reservas encontradas' : 'No se encontraron reservas para hoy'
      });
      
    } catch (error) {
      console.error('Error buscando reservas por DNI:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  // Hacer check-in
  async hacerCheckIn(req, res) {
    const { idEstancia, montoPago } = req.body;
    
    try {
      if (!idEstancia) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la estancia'
        });
      }
      
      const resultado = await Reserva.hacerCheckIn(idEstancia, montoPago || 0);
      
      res.status(200).json({
        success: true,
        message: resultado.message
      });
      
    } catch (error) {
      console.error('Error en check-in:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error en el servidor'
      });
    }
  }
};

export default reservasController;