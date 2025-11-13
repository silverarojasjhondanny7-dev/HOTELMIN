import salesController from '@/controllers/ventaController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    return salesController.getSales(req, res);
  }
  if (req.method === 'POST') {
    return salesController.processSale(req, res);
  }
  res.status(405).json({ message: 'Método no permitido' });
}