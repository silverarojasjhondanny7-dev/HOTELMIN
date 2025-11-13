// ===== PAGES/API/CHECKOUT.JS =====
import checkOutController from '@/controllers/checkOutController';

export default function handler(req, res) {
  switch (req.method) {
    case 'GET':
      if (req.query.floorId) {
        return checkOutController.getOccupiedRoomsByFloor(req, res);
      } else if (req.query.action === 'release-expired') {
        return checkOutController.releaseExpiredRooms(req, res);
      } else {
        return checkOutController.getOccupiedRooms(req, res);
      }
    case 'POST':
      return checkOutController.processCheckOut(req, res);
    default:
      res.status(405).json({ message: 'Método no permitido' });
  }
}