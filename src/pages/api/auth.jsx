// src/pages/api/auth.js
import authController from '@/controllers/authController'; 

export default function handler(req, res) {
  if (req.method === 'POST') {
    if (req.body.action === 'login') {
      return authController.login(req, res);
    } else if (req.body.action === 'register') {
      return authController.register(req, res);
    }
  }

  res.status(405).json({ message: 'Método no permitido' });
}