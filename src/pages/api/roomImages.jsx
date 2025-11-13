// pages/api/roomImages.js - Versión corregida
import roomImageController from '@/controllers/roomImageController';

export const config = {
  api: {
    bodyParser: false, // Deshabilitado para uploads
  },
};

// Función para parsear el body manualmente cuando sea necesario
const parseBody = (req) => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const parsed = JSON.parse(body);
        resolve(parsed);
      } catch (error) {
        reject(error);
      }
    });
  });
};

export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      // Obtener imágenes
      if (req.query.primary === 'true') {
        return await roomImageController.getPrimaryImageByRoomId(req, res);
      }
      return await roomImageController.getImagesByRoomId(req, res);
    }
    
    if (req.method === 'POST') {
      // Establecer imagen como principal
      if (req.query.setPrimary === 'true') {
        try {
          const body = await parseBody(req);
          req.body = body;
          return await roomImageController.setImageAsPrimary(req, res);
        } catch (error) {
          return res.status(400).json({
            success: false,
            message: 'Datos inválidos en el body'
          });
        }
      }
      
      // Subir imagen
      return await roomImageController.uploadImage(req, res);
    }
    
    if (req.method === 'DELETE') {
      return await roomImageController.deleteImage(req, res);
    }
    
    return res.status(405).json({ 
      success: false, 
      message: 'Método no permitido' 
    });
  } catch (error) {
    console.error('Error en handler principal:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message
    });
  }
}