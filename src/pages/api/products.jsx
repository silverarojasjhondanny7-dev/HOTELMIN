import productController from '@/controllers/productController';

export default function handler(req, res) {
  if (req.method === 'GET') {
    if (req.query.id) {
      return productController.getProductById(req, res);
    }
    return productController.getProducts(req, res);
  }
  if (req.method === 'POST') {
    return productController.addProduct(req, res);
  }
  if (req.method === 'PUT') {
    return productController.updateProduct(req, res);
  }
  if (req.method === 'PATCH') {
    return productController.toggleStatus(req, res);
  }
  res.status(405).json({ message: 'Método no permitido' });
}