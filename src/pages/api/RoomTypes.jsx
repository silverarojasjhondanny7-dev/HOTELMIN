// pages/api/RoomTypes.js
import RoomType from '@/models/RoomType';

export default async function handler(req, res) {
  // GET - Obtener todos los tipos de habitación
  if (req.method === 'GET') {
    try {
      const types = await RoomType.getAll();
      res.status(200).json({ 
        success: true, 
        types 
      });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Error al obtener tipos de habitación',
        error: error.message 
      });
    }
  } 
  // POST - Crear un nuevo tipo de habitación
  else if (req.method === 'POST') {
    try {
      const { NombreTipo, Descripcion, Capacidad } = req.body;
      
      if (!NombreTipo) {
        return res.status(400).json({
          success: false,
          message: 'El nombre del tipo de habitación es obligatorio'
        });
      }
      
      const newType = await RoomType.create({
        NombreTipo,
        Descripcion,
        Capacidad
      });
      
      res.status(201).json({
        success: true,
        type: newType,
        message: 'Tipo de habitación creado correctamente'
      });
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({
        success: false,
        message: 'Error al crear el tipo de habitación',
        error: error.message
      });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    res.status(405).json({ 
      success: false, 
      message: `Método ${req.method} no permitido` 
    });
  }
}