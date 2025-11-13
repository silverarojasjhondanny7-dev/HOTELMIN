import reservationController from '@/controllers/reservarController';

export default async function handler(req, res) {
  switch (req.method) {
    case 'POST':
      await reservationController.createReservation(req, res);
      break;
    case 'GET':
      // Podrías añadir manejo para GET si necesitas listar reservas
      res.status(405).json({ message: 'Método no permitido' });
      break;
    default:
      res.setHeader('Allow', ['POST']);
      res.status(405).json({ message: `Método ${req.method} no permitido` });
  }
}