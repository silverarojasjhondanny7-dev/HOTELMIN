// models/RoomImage.js - Con soporte para CloudinaryPublicId
import pool from '@/utils/db';

const RoomImage = {
  async getImagesByRoomId(roomId) {
    try {
      const [rows] = await pool.query(`
        SELECT 
          IDImagen, 
          IDHabitacion, 
          RutaImagen,
          CloudinaryPublicId,
          EsPrincipal
        FROM 
          RoomImage
        WHERE 
          IDHabitacion = ?
        ORDER BY 
          EsPrincipal DESC, 
          IDImagen ASC
      `, [roomId]);
      return rows || [];
    } catch (error) {
      console.error('Error en getImagesByRoomId:', error);
      throw error;
    }
  },
  
  async getPrimaryImageByRoomId(roomId) {
    try {
      const [rows] = await pool.query(`
        SELECT 
          IDImagen, 
          IDHabitacion, 
          RutaImagen,
          CloudinaryPublicId,
          EsPrincipal
        FROM 
          RoomImage
        WHERE 
          IDHabitacion = ? AND
          EsPrincipal = TRUE
        LIMIT 1
      `, [roomId]);
      return rows[0] || null;
    } catch (error) {
      console.error('Error en getPrimaryImageByRoomId:', error);
      throw error;
    }
  },

  async addImage(imageData) {
    try {
      // If this is set as primary, first reset all other images for this room to not primary
      if (imageData.EsPrincipal) {
        await pool.query(
          'UPDATE RoomImage SET EsPrincipal = FALSE WHERE IDHabitacion = ?',
          [imageData.IDHabitacion]
        );
      }
      
      // If this is the first image for this room, make it primary by default
      if (!imageData.EsPrincipal) {
        const [existingImages] = await pool.query(
          'SELECT COUNT(*) as count FROM RoomImage WHERE IDHabitacion = ?',
          [imageData.IDHabitacion]
        );
        
        if (existingImages[0].count === 0) {
          imageData.EsPrincipal = true;
        }
      }

      const [result] = await pool.query(
        'INSERT INTO RoomImage (IDHabitacion, RutaImagen, CloudinaryPublicId, EsPrincipal) VALUES (?, ?, ?, ?)',
        [
          imageData.IDHabitacion,
          imageData.RutaImagen,
          imageData.CloudinaryPublicId || null,
          imageData.EsPrincipal ? 1 : 0
        ]
      );

      return {
        success: true,
        image: {
          IDImagen: result.insertId,
          IDHabitacion: imageData.IDHabitacion,
          RutaImagen: imageData.RutaImagen,
          CloudinaryPublicId: imageData.CloudinaryPublicId,
          EsPrincipal: imageData.EsPrincipal
        }
      };
    } catch (error) {
      console.error('Error en addImage:', error);
      throw error;
    }
  },

  async setImageAsPrimary(imageId, roomId) {
    try {
      // First, set all images for this room to not primary
      await pool.query(
        'UPDATE RoomImage SET EsPrincipal = FALSE WHERE IDHabitacion = ?',
        [roomId]
      );
      
      // Then set the specified image as primary
      const [result] = await pool.query(
        'UPDATE RoomImage SET EsPrincipal = TRUE WHERE IDImagen = ? AND IDHabitacion = ?',
        [imageId, roomId]
      );

      return { 
        success: result.affectedRows > 0,
        message: result.affectedRows > 0 ? 'Imagen principal actualizada' : 'No se encontró la imagen' 
      };
    } catch (error) {
      console.error('Error en setImageAsPrimary:', error);
      throw error;
    }
  },

  async deleteImage(imageId, roomId) {
    try {
      // Check if this is the primary image
      const [isPrimary] = await pool.query(
        'SELECT EsPrincipal FROM RoomImage WHERE IDImagen = ? AND IDHabitacion = ?',
        [imageId, roomId]
      );
      
      // Delete the image
      const [result] = await pool.query(
        'DELETE FROM RoomImage WHERE IDImagen = ? AND IDHabitacion = ?',
        [imageId, roomId]
      );
      
      // If this was the primary image and deletion was successful, set another image as primary
      if (result.affectedRows > 0 && isPrimary.length > 0 && isPrimary[0].EsPrincipal) {
        const [remainingImages] = await pool.query(
          'SELECT IDImagen FROM RoomImage WHERE IDHabitacion = ? LIMIT 1',
          [roomId]
        );
        
        if (remainingImages.length > 0) {
          await this.setImageAsPrimary(remainingImages[0].IDImagen, roomId);
        }
      }

      return { 
        success: result.affectedRows > 0,
        message: result.affectedRows > 0 ? 'Imagen eliminada correctamente' : 'No se encontró la imagen'
      };
    } catch (error) {
      console.error('Error en deleteImage:', error);
      throw error;
    }
  }
};

export default RoomImage;