import reportsController from '@/controllers/reportsController';

export default function handler(req, res) {
  switch (req.method) {
    case 'GET':
      if (req.query.reportType === 'guest-history') {
        return reportsController.getGuestHistory(req, res);
      } else if (req.query.reportType === 'revenue') {
        return reportsController.getRevenueReport(req, res);
      }
      return res.status(400).json({ message: 'Tipo de reporte no especificado o inválido' });
    default:
      res.status(405).json({ message: 'Método no permitido' });
  }
}