import Guest from '@/models/Guest';
import validator from 'validator';

const guestController = {
  async registerGuest(req, res) {
    try {
      const { 
        IDHuesped, 
        tipoDocumento, 
        nombres, 
        apellidos, 
        procedencia, 
        roomId, 
        fechaSalida,
        montoTotal
      } = req.body;
      
      // Validaciones
      if (!IDHuesped) {
        return res.status(400).json({
          success: false,
          message: 'El número de documento es obligatorio'
        });
      }
      
      if (!tipoDocumento) {
        return res.status(400).json({
          success: false,
          message: 'El tipo de documento es obligatorio'
        });
      }
      
      if (!nombres) {
        return res.status(400).json({
          success: false,
          message: 'El nombre es obligatorio'
        });
      }
      
      if (!apellidos) {
        return res.status(400).json({
          success: false,
          message: 'Los apellidos son obligatorios'
        });
      }
      
      if (!procedencia) {
        return res.status(400).json({
          success: false,
          message: 'La procedencia es obligatoria'
        });
      }
      
      if (!roomId) {
        return res.status(400).json({
          success: false,
          message: 'El ID de la habitación es obligatorio'
        });
      }
      
      if (!fechaSalida) {
        return res.status(400).json({
          success: false,
          message: 'La fecha de salida es obligatoria'
        });
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const checkoutDate = new Date(fechaSalida);
      
      if (checkoutDate < today) {
        return res.status(400).json({
          success: false,
          message: 'La fecha de salida debe ser posterior a la fecha actual'
        });
      }
      
      // Crear o actualizar huésped
      const guestResult = await Guest.createGuest({
        IDHuesped,
        tipoDocumento,
        nombres,
        apellidos,
        procedencia
      });
      
      // Crear estancia y asignar habitación 
      const estanciaResult = await Guest.createEstancia(IDHuesped, roomId, fechaSalida, montoTotal);
      
      res.status(201).json({
        success: true,
        message: guestResult.isExisting ? 'Huésped existente registrado con éxito' : 'Nuevo huésped registrado con éxito',
        guest: guestResult.guest,
        estancia: estanciaResult.estancia,
        pago: {
          IDPago: estanciaResult.estancia.IDPago,
          montoPago: estanciaResult.estancia.montoPago,
          fechaPago: estanciaResult.estancia.fechaPago
        }
      });
      
    } catch (error) {
      console.error('Error en registerGuest:', error);

      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({
          success: false,
          message: 'Ya existe una estancia activa para esta habitación'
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

export default guestController;