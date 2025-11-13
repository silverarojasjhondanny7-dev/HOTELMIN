// Actualizar pages/api/reservas.js

import reservasController from '@/controllers/reservasController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    // Buscar reservas por DNI
    if (req.query.dni) {
      return reservasController.buscarReservasPorDNI(req, res);
    }
    // Obtener estadísticas de reservas
    if (req.query.statistics) {
      return reservasController.getReservasStatistics(req, res);
    }
    // Obtener reserva por ID
    if (req.query.id) {
      return reservasController.getReservaById(req, res);
    }
    // Obtener todas las reservas
    return reservasController.getReservas(req, res);
  }
  
  if (req.method === 'POST') {
    // Hacer check-in
    if (req.body.action === 'checkin') {
      return reservasController.hacerCheckIn(req, res);
    }
  }
  
  res.status(405).json({ message: 'Método no permitido' });
}