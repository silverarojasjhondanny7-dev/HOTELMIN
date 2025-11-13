// pages/api/Guests.js
import guestController from '@/controllers/guestController';

export default function handler(req, res) {
  // POST request para registrar un huésped
  if (req.method === 'POST') {
    return guestController.registerGuest(req, res);
  }
  res.status(405).json({ message: 'Método no permitido' });
}