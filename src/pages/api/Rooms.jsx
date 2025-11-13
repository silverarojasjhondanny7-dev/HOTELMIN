// pages/api/Rooms.js
import roomController from '@/controllers/roomController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query.floorId) {
      return roomController.getRoomsByFloor(req, res);
    }
    if (req.query.id) {
      return roomController.getRoomById(req, res);
    }
    return roomController.getRooms(req, res);
  }
  if (req.method === 'POST') {
    return roomController.addRoom(req, res);
  }
  if (req.method === 'PUT') {
    return roomController.updateRoom(req, res);
  }
  if (req.method === 'DELETE') {
    return roomController.deleteRoom(req, res);
  }
  res.status(405).json({ message: 'Método no permitido' });
}