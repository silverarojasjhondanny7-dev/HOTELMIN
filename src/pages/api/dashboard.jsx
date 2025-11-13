import dashboardController from '@/controllers/dashboardController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    return dashboardController.getDashboardData(req, res);
  }

  res.status(405).json({ message: 'Método no permitido' });
}