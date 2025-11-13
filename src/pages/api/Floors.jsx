import floorController from '@/controllers/floorController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query.id) {
      return floorController.getFloorById(req, res);
    }
    return floorController.getFloors(req, res);
  }
  if (req.method === 'POST') {
    return floorController.addFloor(req, res);
  }
  if (req.method === 'PUT') {
    return floorController.updateFloor(req, res);
  }
  if (req.method === 'DELETE') {
    return floorController.deleteFloor(req, res);
  }
  res.status(405).json({ message: 'Método no permitido' });
}