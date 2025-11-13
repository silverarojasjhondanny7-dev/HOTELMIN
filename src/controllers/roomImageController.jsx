// controllers/roomImageController.js - Versión con Cloudinary
import RoomImage from '@/models/RoomImage';
import { IncomingForm } from 'formidable';
import cloudinary from '@/utils/cloudinary';
import fs from 'fs';

export const config = {
  api: {
    bodyParser: false,
  },
};

const roomImageController = {
  async getImagesByRoomId(req, res) {
    const { roomId } = req.query;

    try {
      if (!roomId) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la habitación'
        });
      }

      const images = await RoomImage.getImagesByRoomId(roomId);
      
      res.status(200).json({
        success: true,
        images: images || []
      });
    } catch (error) {
      console.error('Error en getImagesByRoomId:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  async getPrimaryImageByRoomId(req, res) {
    const { roomId } = req.query;

    try {
      if (!roomId) {
        return res.status(400).json({
          success: false,
          message: 'Se requiere el ID de la habitación'
        });
      }

      const image = await RoomImage.getPrimaryImageByRoomId(roomId);
      
      if (!image) {
        return res.status(404).json({
          success: false,
          message: 'No se encontró imagen principal para esta habitación'
        });
      }
      
      res.status(200).json({
        success: true,
        image
      });
    } catch (error) {
      console.error('Error en getPrimaryImageByRoomId:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor',
        error: error.message
      });
    }
  },

  async uploadImage(req, res) {
    try {
      const form = new IncomingForm({
        maxFileSize: 10 * 1024 * 1024, // 10MB
        multiples: false,
        keepExtensions: true,
      });

      form.parse(req, async (err, fields, files) => {
        if (err) {
          console.error('Error al procesar el formulario:', err);
          return res.status(500).json({
            success: false,
            message: 'Error al procesar la imagen',
            error: err.message
          });
        }

        try {
          const roomId = Array.isArray(fields.roomId) ? fields.roomId[0] : fields.roomId;
          const isPrimary = (Array.isArray(fields.isPrimary) ? fields.isPrimary[0] : fields.isPrimary) === 'true';
          
          if (!roomId) {
            return res.status(400).json({
              success: false,
              message: 'Se requiere el ID de la habitación'
            });
          }

          if (!files.image) {
            return res.status(400).json({
              success: false,
              message: 'No se ha proporcionado ninguna imagen'
            });
          }

          const file = Array.isArray(files.image) ? files.image[0] : files.image;
          
          // Validar tipo de archivo
          if (!file.mimetype || !file.mimetype.startsWith('image/')) {
            return res.status(400).json({
              success: false,
              message: 'El archivo debe ser una imagen válida'
            });
          }

          // Subir imagen a Cloudinary
          const uploadResult = await cloudinary.uploader.upload(file.filepath, {
            folder: 'hotel/room-images', // Carpeta en Cloudinary
            public_id: `room_${roomId}_${Date.now()}`, // ID único
            resource_type: 'image',
            transformation: [
              { width: 1200, height: 800, crop: 'limit' }, // Limitar tamaño
              { quality: 'auto' }, // Calidad automática
              { fetch_format: 'auto' } // Formato automático
            ]
          });
          
          // Limpiar archivo temporal
          fs.unlinkSync(file.filepath);
          
          // URL de Cloudinary
          const imageUrl = uploadResult.secure_url;
          const publicId = uploadResult.public_id;
          
          // Guardar en base de datos
          const result = await RoomImage.addImage({
            IDHabitacion: roomId,
            RutaImagen: imageUrl,
            CloudinaryPublicId: publicId, // Guardar el public_id para poder eliminar después
            EsPrincipal: isPrimary
          });
          
          res.status(201).json({
            success: true,
            message: 'Imagen subida correctamente a Cloudinary',
            image: result.image
          });
          
        } catch (uploadError) {
          console.error('Error al procesar la imagen:', uploadError);
          
          // Limpiar archivo temporal si existe
          if (files.image) {
            const file = Array.isArray(files.image) ? files.image[0] : files.image;
            try {
              if (fs.existsSync(file.filepath)) {
                fs.unlinkSync(file.filepath);
              }
            } catch (cleanupError) {
              console.error('Error al limpiar archivo temporal:', cleanupError);
            }
          }
          
          res.status(500).json({
            success: false,
            message: 'Error al subir la imagen a Cloudinary',
            error: uploadError.message
          });
        }
      });
    } catch (error) {
      console.error('Error al procesar upload:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async setImageAsPrimary(req, res) {
    try {
      let body = '';
      req.on('data', chunk => {
        body += chunk.toString();
      });
      
      req.on('end', async () => {
        try {
          const { imageId, roomId } = JSON.parse(body);

          if (!imageId || !roomId) {
            return res.status(400).json({
              success: false,
              message: 'Se requieren los IDs de la imagen y la habitación'
            });
          }

          const result = await RoomImage.setImageAsPrimary(imageId, roomId);
          
          if (result.success) {
            res.status(200).json({
              success: true,
              message: 'Imagen principal actualizada correctamente'
            });
          } else {
            res.status(404).json({
              success: false,
              message: result.message || 'No se encontró la imagen'
            });
          }
        } catch (parseError) {
          console.error('Error al parsear body:', parseError);
          res.status(400).json({
            success: false,
            message: 'Datos inválidos'
          });
        }
      });
    } catch (error) {
      console.error('Error al establecer imagen principal:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  },

  async deleteImage(req, res) {
    const { imageId, roomId } = req.query;

    try {
      if (!imageId || !roomId) {
        return res.status(400).json({
          success: false,
          message: 'Se requieren los IDs de la imagen y la habitación'
        });
      }

      // Obtener detalles de la imagen antes de eliminar
      const images = await RoomImage.getImagesByRoomId(roomId);
      const imageToDelete = images.find(img => img.IDImagen.toString() === imageId.toString());
      
      if (imageToDelete && imageToDelete.CloudinaryPublicId) {
        try {
          // Eliminar de Cloudinary
          await cloudinary.uploader.destroy(imageToDelete.CloudinaryPublicId);
          console.log('Imagen eliminada de Cloudinary:', imageToDelete.CloudinaryPublicId);
        } catch (cloudinaryError) {
          console.warn('Error al eliminar de Cloudinary:', cloudinaryError);
          // Continuar con la eliminación de la BD aunque falle Cloudinary
        }
      }

      // Eliminar de la base de datos
      const result = await RoomImage.deleteImage(imageId, roomId);
      
      if (result.success) {
        res.status(200).json({
          success: true,
          message: 'Imagen eliminada correctamente'
        });
      } else {
        res.status(404).json({
          success: false,
          message: result.message || 'No se encontró la imagen'
        });
      }
    } catch (error) {
      console.error('Error al eliminar imagen:', error);
      res.status(500).json({
        success: false,
        message: 'Error en el servidor',
        error: error.message
      });
    }
  }
};

export default roomImageController;