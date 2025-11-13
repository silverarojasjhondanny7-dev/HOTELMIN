import productController from '@/controllers/productController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    return productController.getProducts(req, res);
  }
  res.status(405).json({ message: 'Método no permitido' });
}