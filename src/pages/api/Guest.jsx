// pages/api/Guest.js
import guestController from '@/controllers/guestsHController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    // Obtener pagos del huésped
    if (req.query.payments) {
      return guestController.getGuestPayments(req, res);
    }
    // Obtener estadísticas del huésped
    if (req.query.statistics) {
      return guestController.getGuestStatistics(req, res);
    }
    // Obtener estancias del huésped
    if (req.query.stays) {
      return guestController.getGuestStays(req, res);
    }
    // Obtener huésped por ID
    if (req.query.id) {
      return guestController.getGuestById(req, res);
    }
    // Obtener todos los huéspedes
    return guestController.getGuests(req, res);
  }
  if (req.method === 'PUT') {
    return guestController.updateGuest(req, res);
  }
  res.status(405).json({ message: 'Método no permitido' });
}