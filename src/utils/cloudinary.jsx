// utils/cloudinary.js
import { v2 as cloudinary } from 'cloudinary';

// Configuración de Cloudinary
cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME || 'dmf86yct9', 
  api_key: process.env.CLOUDINARY_API_KEY || '969771164587498', 
  api_secret: process.env.CLOUDINARY_API_SECRET // DEBES configurar esto en .env.local
});

export default cloudinary;