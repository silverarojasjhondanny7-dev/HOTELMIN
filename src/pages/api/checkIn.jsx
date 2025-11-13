import checkInController from '@/controllers/checkInController';

export default function handler(req, res) {
  switch (req.method) {
    case 'GET':
      if (req.query.type === 'rooms') {
        return checkInController.getAvailableRooms(req, res);
      }
      if (req.query.type === 'guests') {
        return checkInController.getGuests(req, res);
      }
      break;
    case 'POST':
      return checkInController.createCheckIn(req, res);
    default:
      res.status(405).json({ message: 'Método no permitido' });
  }
}