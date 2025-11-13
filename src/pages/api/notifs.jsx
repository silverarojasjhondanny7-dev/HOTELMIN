// /pages/api/notifs.js
import { obtenerNotifs, marcarComoLeida, contarNoLeidas } from '@/services/notifService';

export default async function handler(req, res) {
  const { method } = req;

  switch (method) {
    case 'GET': {
      const { userId } = req.query;
      const result = await obtenerNotifs(userId);
      
      if (result.success) {
        return res.status(200).json(result.notifs);
      } else {
        return res.status(500).json({ error: result.error });
      }
    }

    case 'PUT': {
      const { notifId } = req.body;
      const result = await marcarComoLeida(notifId);
      
      if (result.success) {
        return res.status(200).json({ message: 'Notificación marcada como leída' });
      } else {
        return res.status(500).json({ error: result.error });
      }
    }

    default:
      res.setHeader('Allow', ['GET', 'PUT']);
      res.status(405).end(`Method ${method} Not Allowed`);
  }
}
