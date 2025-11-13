import Reservation from '@/models/Reservar';

const reservationController = {
  async getAvailableRooms(req, res) {
    try {
      const { floorId, startDate, endDate } = req.query;
      
      if (!floorId || !startDate || !endDate) {
        return res.status(400).json({
          success: false,
          message: 'Se requieren floorId, startDate y endDate'
        });
      }

      if (new Date(startDate) >= new Date(endDate)) {
        return res.status(400).json({
          success: false,
          message: 'La fecha de fin debe ser posterior a la de inicio'
        });
      }

      const rooms = await Reservation.getAvailableRooms({ 
        floorId, 
        startDate, 
        endDate 
      });

      res.status(200).json({ 
        success: true, 
        rooms,
        message: rooms.length > 0 ? 'Habitaciones encontradas' : 'No hay habitaciones en este piso'
      });
    } catch (error) {
      console.error('Error en getAvailableRooms:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener habitaciones',
        error: error.message
      });
    }
  },

  async createReservation(req, res) {
    try {
      const {
        tipoDocumento,
        IDHuesped,
        nombres,
        apellidos,
        procedencia,
        telefono,
        email,
        roomId,
        fechaEntrada,
        fechaSalida,
        duracionEstancia,
        montoTotal,
        montoAdelanto = 0,
        observaciones = ''
      } = req.body;

      // Validaciones básicas
      if (!IDHuesped || !nombres || !apellidos || !procedencia || !telefono || 
          !roomId || !fechaEntrada || !fechaSalida || !montoTotal) {
        return res.status(400).json({
          success: false,
          message: 'Faltan campos obligatorios'
        });
      }

      if (new Date(fechaEntrada) >= new Date(fechaSalida)) {
        return res.status(400).json({
          success: false,
          message: 'La fecha de salida debe ser posterior a la de entrada'
        });
      }

      const reservationData = {
        tipoDocumento,
        IDHuesped,
        nombres,
        apellidos,
        procedencia,
        telefono,
        email,
        roomId,
        fechaEntrada,
        fechaSalida,
        montoTotal,
        montoAdelanto,
        observaciones
      };

      const result = await Reservation.createReservation(reservationData);
      
      res.status(201).json({
        success: true,
        reserva: result
      });
    } catch (error) {
      console.error('Error en createReservation:', error);
      res.status(500).json({
        success: false,
        message: 'Error al crear la reserva',
        error: error.message
      });
    }
  },

  async getFloors(req, res) {
    try {
      const floors = await Reservation.getFloors();
      res.status(200).json({ success: true, floors });
    } catch (error) {
      console.error('Error en getFloors:', error);
      res.status(500).json({
        success: false,
        message: 'Error al obtener los pisos',
        error: error.message
      });
    }
  }
};

export default reservationController;